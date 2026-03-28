import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { Resend } from 'resend';
import { z } from 'zod';
import prisma from '@/lib/db';
import { HttpError, normalizeError, verifyAuthHeader } from '@/lib/auth/verify-token';

const createEmployeeSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
});

function isPrismaUniqueConstraintError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) {
    return false;
  }
  if (!('code' in err)) {
    return false;
  }
  const code = (err as { code: unknown }).code;
  return code === 'P2002';
}

function generateEnterpriseCode(): string {
  return `ENT-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
}

export async function POST(req: Request) {
  try {
    const decoded = verifyAuthHeader(req);
    const body = await req.json();
    const parsed = createEmployeeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Missing or invalid fields' }, { status: 400 });
    }

    const { name, email } = parsed.data;
    const enterpriseCode = generateEnterpriseCode();

    const employee = await prisma.employee.create({
      data: {
        name,
        email,
        enterpriseCode,
        companyId: decoded.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        enterpriseCode: true,
        status: true,
        companyId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      try {
        const resend = new Resend(apiKey);
        await resend.emails.send({
          from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
          to: email,
          subject: 'Your enterprise access code',
          text: `Hi ${name},\n\nYou have been added to ${decoded.company} on Cipathon Guard. Your enterprise access code is:\n\n${enterpriseCode}\n\nKeep this code secure and use it where the product asks for your enterprise code.\n\nIf you did not expect this message, contact your administrator (${decoded.email}).\n`,
        });
      } catch (emailErr: unknown) {
        const message =
          emailErr instanceof Error ? emailErr.message : 'Email send failed';
        console.error('Employee welcome email failed', { message, email });
      }
    }

    return NextResponse.json({ success: true, employee }, { status: 201 });
  } catch (err: unknown) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (isPrismaUniqueConstraintError(err)) {
      return NextResponse.json({ error: 'Employee already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: normalizeError(err) }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const decoded = verifyAuthHeader(req);

    const employees = await prisma.employee.findMany({
      where: { companyId: decoded.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        enterpriseCode: true,
        status: true,
        companyId: true,
        allowedDomains: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ success: true, employees });
  } catch (err: unknown) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: normalizeError(err) }, { status: 500 });
  }
}