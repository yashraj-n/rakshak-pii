import fs from "fs";
import { createRequire } from "module";
import path from "path";
import { pathToFileURL } from "url";
import { createCanvas, type SKRSContext2D } from "@napi-rs/canvas";
import { PDFDocument } from "pdf-lib";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import type { TextItem } from "pdfjs-dist/types/src/display/api";
import { runTextInference } from "@/lib/inferenceEngines";
import type { InferenceResponseEntity } from "@yashrajn-cipathon/common";

const RENDER_SCALE = 2;

interface PositionedTextItem {
  str: string;
  x: number;
  baselineY: number;
  top: number;
  width: number;
  height: number;
  fontSize: number;
}

interface IndexedLineItem extends PositionedTextItem {
  startOffset: number;
  endOffset: number;
}

interface RedactionBox {
  x: number;
  y: number;
  width: number;
  height: number;
  tags: string[];
}

type RedactResult = {
  pdf: Buffer;
  entities: InferenceResponseEntity[];
};

let workerConfigured = false;

function ensureTrailingSlash(url: string): string {
  return url.endsWith("/") ? url : `${url}/`;
}

function resolvePdfJsRoot(): string {
  const candidates: string[] = [];

  try {
    const req = createRequire(import.meta.url);
    candidates.push(path.dirname(req.resolve("pdfjs-dist/package.json")));
  } catch {
    // Fallback to workspace/app relative paths when bundled
  }

  candidates.push(
    path.resolve(process.cwd(), "node_modules/pdfjs-dist"),
    path.resolve(process.cwd(), "../../node_modules/pdfjs-dist"),
  );

  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, "legacy/build/pdf.worker.mjs"))) {
      return candidate;
    }
  }

  throw new Error("Unable to locate pdfjs-dist runtime assets");
}

function configurePdfJsWorker(pdfJsRoot: string): void {
  if (workerConfigured) return;
  const workerPath = path.join(pdfJsRoot, "legacy/build/pdf.worker.mjs");
  pdfjsLib.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;
  workerConfigured = true;
}

function isTextItem(item: unknown): item is TextItem {
  return (
    typeof item === "object" &&
    item !== null &&
    "str" in item &&
    typeof (item as TextItem).str === "string"
  );
}

/**
 * Converts PDF.js text items into viewport-pixel bounding boxes and groups them
 * into visual horizontal reading lines so NER receives full line context.
 */
function groupItemsIntoLines(
  rawItems: unknown[],
  viewport: pdfjsLib.PageViewport,
): IndexedLineItem[][] {
  const positioned: PositionedTextItem[] = [];

  for (const raw of rawItems) {
    if (!isTextItem(raw) || raw.str.trim().length === 0) continue;

    const tx = pdfjsLib.Util.transform(viewport.transform, raw.transform);
    const fontSize = Math.hypot(tx[2], tx[3]) || raw.height * viewport.scale || 12 * viewport.scale;
    const width = Math.max(raw.width * viewport.scale, 1);
    const x = tx[4];
    const baselineY = tx[5];
    const top = baselineY - fontSize * 0.92;
    const height = fontSize * 1.28;

    positioned.push({
      str: raw.str,
      x,
      baselineY,
      top,
      width,
      height,
      fontSize,
    });
  }

  if (positioned.length === 0) return [];

  // Sort top-to-bottom, then left-to-right
  positioned.sort((a, b) => a.baselineY - b.baselineY || a.x - b.x);

  const lines: PositionedTextItem[][] = [];
  for (const item of positioned) {
    const lastLine = lines[lines.length - 1];
    if (!lastLine) {
      lines.push([item]);
      continue;
    }

    const anchor = lastLine[0];
    const tolerance = Math.max(Math.min(anchor.fontSize, item.fontSize) * 0.45, 4);
    if (Math.abs(item.baselineY - anchor.baselineY) <= tolerance) {
      lastLine.push(item);
    } else {
      lines.push([item]);
    }
  }

  return lines.map((line) => {
    line.sort((a, b) => a.x - b.x);
    let offset = 0;
    return line.map((item, idx) => {
      if (idx > 0) offset += 1; // Single space separator in joined lineText
      const startOffset = offset;
      const endOffset = startOffset + item.str.length;
      offset = endOffset;
      return {
        ...item,
        startOffset,
        endOffset,
      };
    });
  });
}

function mergeAdjacentBoxes(boxes: RedactionBox[]): RedactionBox[] {
  if (boxes.length <= 1) return boxes;

  const sorted = [...boxes].sort((a, b) => a.x - b.x);
  const merged: RedactionBox[] = [{ ...sorted[0], tags: [...sorted[0].tags] }];

  for (let i = 1; i < sorted.length; i++) {
    const curr = sorted[i];
    const prev = merged[merged.length - 1];
    const prevRight = prev.x + prev.width;
    const currRight = curr.x + curr.width;
    const verticalOverlap =
      Math.min(prev.y + prev.height, curr.y + curr.height) - Math.max(prev.y, curr.y);
    const horizontalGap = curr.x - prevRight;

    if (verticalOverlap > 0 && horizontalGap <= Math.max(prev.height, curr.height) * 0.85) {
      const nextX = Math.min(prev.x, curr.x);
      const nextY = Math.min(prev.y, curr.y);
      const nextRight = Math.max(prevRight, currRight);
      const nextBottom = Math.max(prev.y + prev.height, curr.y + curr.height);

      prev.x = nextX;
      prev.y = nextY;
      prev.width = nextRight - nextX;
      prev.height = nextBottom - nextY;
      for (const tag of curr.tags) {
        prev.tags.push(tag);
      }
    } else {
      merged.push({ ...curr, tags: [...curr.tags] });
    }
  }

  return merged;
}

/**
 * Computes pixel-space redaction rectangles for every PII entity detected on a page.
 */
async function collectPageRedactions(
  lines: IndexedLineItem[][],
  canvasWidth: number,
  canvasHeight: number,
): Promise<{ boxes: RedactionBox[]; entities: InferenceResponseEntity[] }> {
  const pageEntities: InferenceResponseEntity[] = [];
  const allBoxes: RedactionBox[] = [];

  for (const line of lines) {
    const lineText = line.map((item) => item.str).join(" ");
    if (lineText.trim().length === 0) continue;

    const { entities } = await runTextInference(lineText);
    if (entities.length === 0) continue;

    pageEntities.push(...entities);

    const lineBoxes: RedactionBox[] = [];
    for (const entity of entities) {
      const overlapping = line.filter(
        (item) => Math.max(entity.start, item.startOffset) < Math.min(entity.end, item.endOffset),
      );
      if (overlapping.length === 0) continue;

      let minX = Number.POSITIVE_INFINITY;
      let minY = Number.POSITIVE_INFINITY;
      let maxRight = 0;
      let maxBottom = 0;
      let maxFontSize = 0;

      for (const item of overlapping) {
        const charLen = Math.max(1, item.str.length);
        const localStart = Math.max(0, entity.start - item.startOffset);
        const localEnd = Math.min(item.str.length, entity.end - item.startOffset);
        const sliceX = item.x + item.width * (localStart / charLen);
        const sliceRight = item.x + item.width * (localEnd / charLen);

        minX = Math.min(minX, sliceX);
        maxRight = Math.max(maxRight, sliceRight);
        minY = Math.min(minY, item.top);
        maxBottom = Math.max(maxBottom, item.top + item.height);
        maxFontSize = Math.max(maxFontSize, item.fontSize);
      }

      const padX = Math.max(3 * RENDER_SCALE, maxFontSize * 0.18);
      const padY = Math.max(2 * RENDER_SCALE, maxFontSize * 0.12);
      const boxX = Math.max(0, minX - padX);
      const boxY = Math.max(0, minY - padY);
      const boxRight = Math.min(canvasWidth, maxRight + padX);
      const boxBottom = Math.min(canvasHeight, maxBottom + padY);

      lineBoxes.push({
        x: boxX,
        y: boxY,
        width: Math.max(1, boxRight - boxX),
        height: Math.max(1, boxBottom - boxY),
        tags: [entity.entity],
      });
    }

    allBoxes.push(...mergeAdjacentBoxes(lineBoxes));
  }

  return { boxes: allBoxes, entities: pageEntities };
}

function paintRedactionBoxes(ctx: SKRSContext2D, boxes: RedactionBox[]): void {
  for (const box of boxes) {
    ctx.fillStyle = "#000000";
    ctx.fillRect(box.x, box.y, box.width, box.height);

    const label = box.tags.map((tag) => `[${tag}]`).join(" ");
    const baseFontSize = Math.min(box.height * 0.58, 10 * RENDER_SCALE);
    const maxTextWidth = Math.max(box.width - 4 * RENDER_SCALE, 8);

    ctx.font = `600 ${baseFontSize}px Helvetica, Arial, sans-serif`;
    const measuredWidth = ctx.measureText(label).width;
    const finalFontSize =
      measuredWidth > maxTextWidth
        ? Math.max(baseFontSize * (maxTextWidth / measuredWidth) * 0.96, 4.5 * RENDER_SCALE)
        : baseFontSize;

    ctx.font = `600 ${finalFontSize}px Helvetica, Arial, sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.fillText(label, box.x + 2 * RENDER_SCALE, box.y + box.height / 2, maxTextWidth);
  }
}

/**
 * Extracts text via pdfjs-dist, detects PII spans with line context, renders each
 * page to a high-DPI canvas with opaque redaction boxes, and rebuilds a fresh PDF
 * containing only rasterized page images so zero underlying text can be extracted.
 */
export async function redactPdfBuffer(buffer: Buffer): Promise<RedactResult> {
  const pdfJsRoot = resolvePdfJsRoot();
  configurePdfJsWorker(pdfJsRoot);

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    standardFontDataUrl: ensureTrailingSlash(
      pathToFileURL(path.join(pdfJsRoot, "standard_fonts")).href,
    ),
    cMapUrl: ensureTrailingSlash(pathToFileURL(path.join(pdfJsRoot, "cmaps")).href),
    cMapPacked: true,
    useSystemFonts: true,
  });

  const allEntities: InferenceResponseEntity[] = [];
  const outputDoc = await PDFDocument.create();

  try {
    const sourceDoc = await loadingTask.promise;

    for (let pageNum = 1; pageNum <= sourceDoc.numPages; pageNum++) {
      const page = await sourceDoc.getPage(pageNum);
      const unscaledViewport = page.getViewport({ scale: 1 });
      const renderViewport = page.getViewport({ scale: RENDER_SCALE });

      const canvas = createCanvas(
        Math.ceil(renderViewport.width),
        Math.ceil(renderViewport.height),
      );
      const ctx = canvas.getContext("2d");

      // Paint opaque white backdrop before rendering transparent/unfilled PDF pages
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvas: canvas as unknown as HTMLCanvasElement,
        canvasContext: ctx as unknown as CanvasRenderingContext2D,
        viewport: renderViewport,
      }).promise;

      const textContent = await page.getTextContent();
      const lines = groupItemsIntoLines(textContent.items, renderViewport);
      const { boxes, entities } = await collectPageRedactions(
        lines,
        canvas.width,
        canvas.height,
      );

      allEntities.push(...entities);
      paintRedactionBoxes(ctx, boxes);

      const pngBytes = canvas.toBuffer("image/png");
      const embeddedPage = await outputDoc.embedPng(pngBytes);
      const outPage = outputDoc.addPage([unscaledViewport.width, unscaledViewport.height]);
      outPage.drawImage(embeddedPage, {
        x: 0,
        y: 0,
        width: unscaledViewport.width,
        height: unscaledViewport.height,
      });

      page.cleanup();
    }
  } finally {
    await loadingTask.destroy();
  }

  const pdfBytes = await outputDoc.save();
  return {
    pdf: Buffer.from(pdfBytes),
    entities: allEntities,
  };
}
