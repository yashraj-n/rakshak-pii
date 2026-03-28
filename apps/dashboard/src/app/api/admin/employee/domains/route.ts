import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { HttpError, normalizeError, verifyAuthHeader } from '@/lib/auth/verify-token';

const updateDomainsSchema = z.object({
  employeeId: z.string().min(1),
  allowedDomains: z.array(z.string().min(1)),
});

export async function PUT(req: Request) {
  try {
    const decoded = verifyAuthHeader(req);
    const body = await req.json();
    const parsed = updateDomainsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request body', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { employeeId, allowedDomains } = parsed.data;

    // Ensure employee belongs to the authenticated company
    const existing = await prisma.employee.findFirst({
      where: { id: employeeId, companyId: decoded.id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 },
      );
    }

    const employee = await prisma.employee.update({
      where: { id: employeeId },
      data: { allowedDomains },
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

    return NextResponse.json({ success: true, employee });
  } catch (err: unknown) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: normalizeError(err) }, { status: 500 });
  }
}
