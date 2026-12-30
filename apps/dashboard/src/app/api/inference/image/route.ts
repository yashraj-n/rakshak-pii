import { NextRequest, NextResponse } from "next/server";
import { imageInferenceRequestSchema, type InferenceResponseEntity } from "@yashrajn-cipathon/common";
import { runTextInference } from "@/lib/inferenceEngines";
import { boxBlurRegion } from "@/lib/imageBlur";
import { createCanvas, loadImage } from "canvas";
import type { CanvasRenderingContext2D } from "canvas";
import { createWorker } from "tesseract.js";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = imageInferenceRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request body", message: parsed.error.issues },
        { status: 400 },
      );
    }

    const { image: base64Data } = parsed.data;

    // Strip "data:*;base64," prefix if it exists
    const base64Str = base64Data.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Str, "base64");

    // Load image into canvas
    const img = await loadImage(buffer);
    const canvas = createCanvas(img.width, img.height);
    const ctx = canvas.getContext("2d") as unknown as CanvasRenderingContext2D;
    ctx.drawImage(img, 0, 0);

    // Initialize Tesseract worker
    const worker = await createWorker("eng");

    try {
      // Extract text and layout blocks
      const { data } = await worker.recognize(buffer, {}, { text: true, blocks: true });
      
      console.log(`[Image Inference] Tesseract recognized ${data.text.length} characters.`);
      
      const blurredBoxes = new Set<string>(); // Keep track to prevent double blur
      const allEntities: InferenceResponseEntity[] = [];
      
      if (data.blocks) {
        for (const block of data.blocks) {
          if (!block.paragraphs) continue;
          
          for (const paragraph of block.paragraphs) {
            if (!paragraph.lines) continue;

            for (const line of paragraph.lines) {
              if (!line.words || line.words.length === 0) continue;

              const words = line.words;
              // Build line string with space joining
              const lineText = words.map(w => w.text).join(" ");

              // Run NLP inference on the whole line
              const { entities } = await runTextInference(lineText);
              
              allEntities.push(...entities);

              if (lineText.trim().length > 0) {
                console.log(`[Image Inference] Processed line: "${lineText}"`);
                if (entities.length > 0) {
                   console.log(`[Image Inference] Detected entities:`, entities.map(e => `${e.entity} ('${e.word}')`));
                }
              }

              // Map character indices back to the items in `words` array
              const wordCharRanges: { startIndex: number; endIndex: number; word: typeof words[0] }[] = [];
              let currentOffset = 0;
              for (const word of words) {
                wordCharRanges.push({
                  startIndex: currentOffset,
                  endIndex: currentOffset + word.text.length,
                  word: word
                });
                currentOffset += word.text.length + 1; // +1 to account for the space
              }

              // Check if the whole line is marked as CODE (which outputs an entity from 0 to length)
              const isFullLineCode = entities.find(
                e => e.entity === "CODE" && e.start === 0 && e.end === lineText.length
              );

              if (isFullLineCode) {
                 for (const word of words) {
                    const { x0, y0, x1, y1 } = word.bbox;
                    const key = `${x0},${y0},${x1},${y1}`;
                    if (!blurredBoxes.has(key)) {
                      boxBlurRegion(ctx, x0, y0, x1 - x0, y1 - y0);
                      blurredBoxes.add(key);
                    }
                 }
                 continue; // fully redacted the line
              }

              // Process individual PII entity spans
              for (const entity of entities) {
                // Find all words whose text span overlaps the entity span
                const overlappingWords = wordCharRanges.filter(range => {
                  return Math.max(entity.start, range.startIndex) < Math.min(entity.end, range.endIndex);
                });

                for (const { word } of overlappingWords) {
                  const { x0, y0, x1, y1 } = word.bbox;
                  const key = `${x0},${y0},${x1},${y1}`;
                  if (!blurredBoxes.has(key)) {
                    boxBlurRegion(ctx, x0, y0, x1 - x0, y1 - y0);
                    blurredBoxes.add(key);
                  }
                }
              }
            }
          }
        }
      }

      // Output blurred binary image
      const outBuf = canvas.toBuffer("image/png");
      
      const encodedEntities = Buffer.from(JSON.stringify(allEntities), "utf8").toString("base64");

      return new NextResponse(new Uint8Array(outBuf), {
        headers: {
          "Content-Type": "image/png",
          "Content-Disposition": 'inline; filename="redacted-image.png"',
          "X-Detected-Entities": encodedEntities
        },
      });

    } finally {
      await worker.terminate();
    }
  } catch (error) {
    console.error("Image Inference Error:", error);
    return NextResponse.json(
      {
        error: "Image processing failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
