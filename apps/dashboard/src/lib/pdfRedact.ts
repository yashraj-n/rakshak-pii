import PDFParser, { type Output, type Text } from 'pdf2json';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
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
 * Returns a new PDF buffer with PII text replaced by entity labels
 * (e.g. [PERSON], [EMAIL]) drawn over black rectangles,
 * along with all detected entities.
 */
export async function redactPdfBuffer(buffer: Buffer): Promise<RedactResult> {
  const [pdfData, pdfDoc] = await Promise.all([
    parsePdfBuffer(buffer),
    PDFDocument.load(buffer),
  ]);

  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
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

      const { redacted, entities } = await runTextInference(text);
      if (entities.length === 0) {
        continue;
      }

      allEntities.push(...entities);

      // Get text metrics from the original block
      const fontSize = textBlock.R[0]?.TS[1] ?? 12;
      const rectX = textBlock.x * scaleX;
      const rectW = textBlock.w;
      const rectH = fontSize * 0.8;
      const rectY = pdfLibPage.getHeight() - textBlock.y * scaleY - rectH;

      // 1. Draw a black rectangle to cover the original text
      pdfLibPage.drawRectangle({
        x: rectX,
        y: rectY,
        width: rectW,
        height: rectH * 1.2,
        color: rgb(0, 0, 0),
      });

      // 2. Draw the redacted text on top of the black box
      //    Scale font size down to fit the redacted text within the box
      const redactedText = redacted;
      const labelFontSize = Math.min(fontSize * 0.65, 10);
      const textWidth = helveticaFont.widthOfTextAtSize(redactedText, labelFontSize);

      // If the redacted text is wider than the box, shrink it further
      const finalFontSize = textWidth > rectW
        ? labelFontSize * (rectW / textWidth) * 0.95
        : labelFontSize;

      const textYOffset = rectY + (rectH * 1.2 - finalFontSize) / 2 + 1;

      pdfLibPage.drawText(redactedText, {
        x: rectX + 2,
        y: textYOffset,
        size: finalFontSize,
        font: helveticaFont,
        color: rgb(1, 1, 1), // White text on black box
      });
    }
  }

  const pdfBytes = await pdfDoc.save();
  return {
    pdf: Buffer.from(pdfBytes),
    entities: allEntities,
  };
}
