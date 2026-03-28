import { NextRequest, NextResponse } from 'next/server';
import { pdfInferenceRequestSchema } from '@yashrajn-cipathon/common';
import { redactPdfBuffer } from '@/lib/pdfRedact';

export const runtime = 'nodejs';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = pdfInferenceRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request body', message: parsed.error.issues },
        { status: 400 },
      );
    }

    const { pdf: base64Data } = parsed.data;

    // Strip "data:application/pdf;base64," prefix if present
    const base64Str = base64Data.replace(
      /^data:application\/pdf;base64,/,
      '',
    );
    const buffer = Buffer.from(base64Str, 'base64');

    const { pdf, entities } = await redactPdfBuffer(buffer);

    const encodedEntities = Buffer.from(
      JSON.stringify(entities),
      'utf8',
    ).toString('base64');

    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline; filename="redacted.pdf"',
        'X-Detected-Entities': encodedEntities,
      },
    });
  } catch (error) {
    console.error('PDF Inference Error:', error);
    return NextResponse.json(
      {
        error: 'PDF processing failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
