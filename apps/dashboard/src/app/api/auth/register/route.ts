import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Resend } from 'resend';
import { z } from 'zod';
import prisma from '@/lib/db';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(1),
  company: z.string().min(1),
});

function normalizeError(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  return 'An unexpected error occurred';
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Missing or invalid required fields' },
        { status: 400 },
      );
    }

    const { email, password, fullName, company } = parsed.data;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verifyToken = crypto.randomBytes(32).toString('hex');

    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        company,
        verifyToken,
      },
    });

    const resend = new Resend(process.env.RESEND_API_KEY!);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const verifyLink = `${appUrl}/api/auth/verify?token=${verifyToken}`;

    try {
      await resend.emails.send({
        from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
        to: email,
        subject: 'Action Required: Confirm your dashboard access',
        text: `Hi ${fullName},\n\nThanks for creating an account with us. We just need to quickly verify this email address to activate your dashboard access for ${company}.\n\nPlease copy and paste the following link into your browser to confirm your email:\n${verifyLink}\n\nIf you didn't create this account, please ignore this message.\n\nBest regards,\nThe Engineering Team`,
      });
    } catch {
      // Email delivery failure is non-blocking; the verify link is returned in dev.
    }

    return NextResponse.json({
      success: true,
      message:
        'Registration successful. Check your email for the verification link.',
      ...(process.env.NODE_ENV !== 'production' && { verifyLink }),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: normalizeError(err) },
      { status: 500 },
    );
  }
}
