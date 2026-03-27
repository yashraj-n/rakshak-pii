import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { HttpError, normalizeError, verifyAuthHeader } from '@/lib/auth/verify-token';

export async function GET(req: Request) {
  try {
    const decoded = verifyAuthHeader(req);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        company: true,
        isVerified: true,
        reportEmails: true,
        redactionSensitivity: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, user });
  } catch (err: unknown) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: normalizeError(err) },
      { status: 500 },
    );
  }
}
