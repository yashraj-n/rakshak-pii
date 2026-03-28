import PDFParser, { type Output, type Text } from 'pdf2json';
import { PDFDocument, rgb } from 'pdf-lib';
import { runTextInference } from '@/lib/inferenceEngines';
import type { InferenceResponseEntity } from '@yashrajn-cipathon/common';

/** URL-decode a pdf2json text run string */
function decodeTextRun(t: string): string {
  try {
    return decodeURIComponent(t);
  } catch {
    return t;
  }
}

/** Join all runs in a Text block into a single decoded string */
function extractTextContent(block: Text): string {
  return block.R.map((run) => decodeTextRun(run.T)).join('');
}

/** Wrap the pdf2json event-based API into a Promise */
function parsePdfBuffer(buffer: Buffer): Promise<Output> {
  return new Promise((resolve, reject) => {
    const parser = new PDFParser();

    parser.on('pdfParser_dataReady', (pdfData: Output) => {
      resolve(pdfData);
    });

    parser.on('pdfParser_dataError', (err: { parserError: Error } | Error) => {
      const error = 'parserError' in err ? err.parserError : err;
      reject(error);
    });

    parser.parseBuffer(buffer);
  });
}

type RedactResult = {
  pdf: Buffer;
  entities: InferenceResponseEntity[];
};

/**
 * Orchestrates PDF text extraction, PII inference, and redaction.
 * Returns a new PDF buffer with black rectangles over detected PII,
 * along with all detected entities.
 */
export async function redactPdfBuffer(buffer: Buffer): Promise<RedactResult> {
  const [pdfData, pdfDoc] = await Promise.all([
    parsePdfBuffer(buffer),
    PDFDocument.load(buffer),
  ]);

  const pdfLibPages = pdfDoc.getPages();
  const allEntities: InferenceResponseEntity[] = [];

  for (let i = 0; i < pdfData.Pages.length; i++) {
    const pageData = pdfData.Pages[i];
    const pdfLibPage = pdfLibPages[i];
    if (!pageData || !pdfLibPage) {
      continue;
    }

    const scaleX = pdfLibPage.getWidth() / pageData.Width;
    const scaleY = pdfLibPage.getHeight() / pageData.Height;

    for (const textBlock of pageData.Texts) {
      const text = extractTextContent(textBlock).trim();
      if (text.length === 0) {
        continue;
      }

      const { entities } = await runTextInference(text);
      if (entities.length === 0) {
        continue;
      }

      allEntities.push(...entities);

      // Draw a black rectangle over the entire text block that contains PII
      const fontSize =
        textBlock.R[0]?.TS[1] ?? 12;
      const rectX = textBlock.x * scaleX;
      const rectW = textBlock.w;
      const rectH = fontSize * 0.8;
      const rectY = pdfLibPage.getHeight() - textBlock.y * scaleY - rectH;

      pdfLibPage.drawRectangle({
        x: rectX,
        y: rectY,
        width: rectW,
        height: rectH * 1.2,
        color: rgb(0, 0, 0),
      });
    }
  }

  const pdfBytes = await pdfDoc.save();
  return {
    pdf: Buffer.from(pdfBytes),
    entities: allEntities,
  };
}
