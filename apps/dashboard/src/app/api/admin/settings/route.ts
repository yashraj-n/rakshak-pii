import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { HttpError, normalizeError, verifyAuthHeader } from '@/lib/auth/verify-token';

const patchSettingsSchema = z.object({
  reportEmails: z
    .array(z.string().email())
    .optional(),
  redactionSensitivity: z
    .enum(['conservative', 'balanced', 'aggressive'])
    .optional(),
  digestFrequency: z
    .enum(['none', '1h', '6h', '1d', '1w'])
    .optional(),
});

export async function GET(req: Request) {
  try {
    const decoded = verifyAuthHeader(req);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        reportEmails: true,
        redactionSensitivity: true,
        digestFrequency: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, settings: user });
  } catch (err: unknown) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: normalizeError(err) }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const decoded = verifyAuthHeader(req);

    const body = await req.json();
    const parsed = patchSettingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid settings payload' },
        { status: 400 },
      );
    }

    const updates: Record<string, unknown> = {};
    if (parsed.data.reportEmails !== undefined) {
      updates.reportEmails = parsed.data.reportEmails;
    }
    if (parsed.data.redactionSensitivity !== undefined) {
      updates.redactionSensitivity = parsed.data.redactionSensitivity;
    }
    if (parsed.data.digestFrequency !== undefined) {
      updates.digestFrequency = parsed.data.digestFrequency;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 },
      );
    }

    const updated = await prisma.user.update({
      where: { id: decoded.id },
      data: updates,
      select: {
        reportEmails: true,
        redactionSensitivity: true,
        digestFrequency: true,
      },
    });

    return NextResponse.json({ success: true, settings: updated });
  } catch (err: unknown) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: normalizeError(err) }, { status: 500 });
  }
}
