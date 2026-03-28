import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { FREQUENCY_MS, FREQUENCY_LABEL, sendDigestEmail } from '@/lib/activity/send-digest';

/**
 * GET /api/cron/digest
 *
 * Called periodically (e.g. every hour via Vercel Cron or an external scheduler).
 * Secured by CRON_SECRET header.
 *
 * For each user with digestFrequency !== 'none' whose digest is due,
 * queries ActivityLogs in the time window and sends a recap email.
 */
export async function GET(req: Request) {
  /* ── Auth ── */
  const secret = process.env.CRON_SECRET;
  const provided = req.headers.get('x-cron-secret') ?? new URL(req.url).searchParams.get('secret');

  if (secret && provided !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const force = searchParams.get('force') === 'true';

  const now = new Date();
  let digestsSent = 0;
  let totalIncidents = 0;
  const involvedEmployeeIds = new Set<string>();

  try {
    /* ── Find all users who have a digest configured ── */
    const users = await prisma.user.findMany({
      where: {
        digestFrequency: { not: 'none' },
        reportEmails: { isEmpty: false },
      },
      select: {
        id: true,
        company: true,
        reportEmails: true,
        digestFrequency: true,
        lastDigestSentAt: true,
      },
    });

    for (const user of users) {
      const frequencyMs = FREQUENCY_MS[user.digestFrequency];
      if (!frequencyMs) continue;

      /* ── Check if digest is due (skip check when force=true) ── */
      const windowStart = (!force && user.lastDigestSentAt)
        ? new Date(user.lastDigestSentAt.getTime())
        : new Date(now.getTime() - frequencyMs);

      const msSinceLast = now.getTime() - windowStart.getTime();
      if (!force && user.lastDigestSentAt && msSinceLast < frequencyMs) continue;

      /* ── Gather employees for this company ── */
      const employees = await prisma.employee.findMany({
        where: { companyId: user.id },
        select: { id: true, name: true, email: true },
      });

      if (employees.length === 0) continue;

      const employeeIds = employees.map((e: { id: string }) => e.id);

      /* ── Query logs in the window ── */
      const logs = await prisma.activityLog.findMany({
        where: {
          employeeId: { in: employeeIds },
          createdAt: { gte: windowStart, lte: now },
        },
        orderBy: { createdAt: 'desc' },
      });

      /* Track stats */
      totalIncidents += logs.length;
      for (const log of logs) {
        involvedEmployeeIds.add(log.employeeId);
      }

      /* ── Send digest (even if 0 logs — a "no incidents" email is useful) ── */
      const windowLabel = FREQUENCY_LABEL[user.digestFrequency] ?? user.digestFrequency;

      await sendDigestEmail({
        companyName: user.company,
        reportEmails: user.reportEmails,
        logs,
        employees,
        windowLabel,
      });

      /* ── Update lastDigestSentAt ── */
      await prisma.user.update({
        where: { id: user.id },
        data: { lastDigestSentAt: now },
      });

      digestsSent++;
    }

    return NextResponse.json({
      success: true,
      digestsSent,
      employeesInvolved: involvedEmployeeIds.size,
      totalIncidents,
      timestamp: now.toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Digest cron failed';
    console.error('Digest cron error', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
