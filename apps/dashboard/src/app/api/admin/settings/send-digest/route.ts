import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { HttpError, normalizeError, verifyAuthHeader } from '@/lib/auth/verify-token';
import { FREQUENCY_MS, FREQUENCY_LABEL, sendDigestEmail } from '@/lib/activity/send-digest';

export async function POST(req: Request) {
  try {
    const decoded = verifyAuthHeader(req);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        company: true,
        reportEmails: true,
        digestFrequency: true,
        lastDigestSentAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.digestFrequency === 'none' || user.reportEmails.length === 0) {
      return NextResponse.json(
        { error: 'Digest not configured' },
        { status: 400 },
      );
    }

    const now = new Date();
    const frequencyMs = FREQUENCY_MS[user.digestFrequency];
    if (!frequencyMs) {
      return NextResponse.json(
        { error: 'Invalid digest frequency' },
        { status: 400 },
      );
    }

    // Since this is a manual trigger, we always look back the full frequency window
    const windowStart = new Date(now.getTime() - frequencyMs);

    const employees = await prisma.employee.findMany({
      where: { companyId: user.id },
      select: { id: true, name: true, email: true },
    });

    if (employees.length === 0) {
      return NextResponse.json(
        { error: 'No employees found for this company' },
        { status: 400 },
      );
    }

    const employeeIds = employees.map((e) => e.id);

    const logs = await prisma.activityLog.findMany({
      where: {
        employeeId: { in: employeeIds },
        createdAt: { gte: windowStart, lte: now },
      },
      orderBy: { createdAt: 'desc' },
    });

    const windowLabel = FREQUENCY_LABEL[user.digestFrequency] ?? user.digestFrequency;

    await sendDigestEmail({
      companyName: user.company,
      reportEmails: user.reportEmails,
      logs,
      employees,
      windowLabel,
    });

    // We also update the timestamp so the next scheduled one respects this manual send
    await prisma.user.update({
      where: { id: user.id },
      data: { lastDigestSentAt: now },
    });

    return NextResponse.json({
      success: true,
      employeesInvolved: new Set(logs.map(l => l.employeeId)).size,
      totalIncidents: logs.length,
      timestamp: now.toISOString(),
    });
  } catch (err: unknown) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: normalizeError(err) }, { status: 500 });
  }
}
