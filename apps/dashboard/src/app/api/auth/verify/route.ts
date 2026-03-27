import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';

const verifySchema = z.object({
  token: z.string().min(1),
});

function normalizeError(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  return 'An unexpected error occurred';
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const parsed = verifySchema.safeParse({ token: searchParams.get('token') });

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Verification token is required' },
        { status: 400 },
      );
    }

    const { token } = parsed.data;

    const user = await prisma.user.findFirst({ where: { verifyToken: token } });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired verification token' },
        { status: 400 },
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true, verifyToken: null },
    });

    return new NextResponse(
      `<html>
        <head>
          <title>Email Verified</title>
          <style>
            body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; background-color: #f9fafb; margin: 0; }
            .container { text-align: center; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
            h1 { color: #10b981; }
            p { color: #4b5563; }
            a { display: inline-block; margin-top: 20px; padding: 10px 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 4px; }
            a:hover { background-color: #2563eb; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Email Verified Successfully</h1>
            <p>Your account is now active. You can log in using your credentials.</p>
            <a href="/">Return to App</a>
          </div>
        </body>
      </html>`,
      { headers: { 'Content-Type': 'text/html' } },
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { error: normalizeError(err) },
      { status: 500 },
    );
  }
}
