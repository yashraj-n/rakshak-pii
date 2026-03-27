import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { HttpError, normalizeError, verifyAuthHeader } from '@/lib/auth/verify-token';
import { computeRiskLevel } from '@/lib/utils';
import { shouldAlert, sendSeverityAlert } from '@/lib/activity/send-alert';

const logIngestSchema = z.object({
  payload: z.string().min(1),
  type: z.enum(['paste', 'type']),
  detectionType: z.array(z.string().min(1)).min(1),
  probability: z.number().int().min(0).max(100),
  status: z.enum(['blocked', 'allowed']),
});

const getLogQuerySchema = z.object({
  employeeId: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export async function POST(req: Request) {
  try {
    const enterpriseCode = req.headers.get('x-enterprise-code');
    if (!enterpriseCode) {
      return NextResponse.json(
        { error: 'X-Enterprise-Code header is required' },
        { status: 401 },
      );
    }

    const body = await req.json();
    const parsed = logIngestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Missing or invalid activity log fields' },
        { status: 400 },
      );
    }

    const employee = await prisma.employee.findUnique({
      where: { enterpriseCode },
      select: { id: true, name: true, email: true, companyId: true },
    });

    if (!employee) {
      return NextResponse.json({ error: 'Invalid enterprise code' }, { status: 401 });
    }

    const severity = computeRiskLevel(parsed.data.detectionType);

    const created = await prisma.activityLog.create({
      data: {
        employeeId: employee.id,
        payload: parsed.data.payload,
        type: parsed.data.type,
        detectionType: parsed.data.detectionType,
        probability: parsed.data.probability,
        status: parsed.data.status,
        severity,
      },
      select: {
        id: true,
        createdAt: true,
      },
    });

    // Fire-and-forget alert email
    dispatchAlertIfNeeded(
      employee.id,
      employee.name,
      employee.email,
      employee.companyId,
      severity,
      parsed.data.detectionType,
      parsed.data.payload,
      parsed.data.status,
    ).catch(() => {});

    return NextResponse.json(
      { success: true, id: created.id, createdAt: created.createdAt },
      { status: 201 },
    );
  } catch (err: unknown) {
    return NextResponse.json({ error: normalizeError(err) }, { status: 500 });
  }
}

/**
 * Fire-and-forget: check company sensitivity and send email alerts if needed.
 */
async function dispatchAlertIfNeeded(
  employeeId: string,
  employeeName: string,
  employeeEmail: string,
  companyId: string,
  severity: string,
  detectionType: string[],
  payload: string,
  status: string,
): Promise<void> {
  try {
    const company = await prisma.user.findUnique({
      where: { id: companyId },
      select: {
        company: true,
        reportEmails: true,
        redactionSensitivity: true,
      },
    });

    if (!company || company.reportEmails.length === 0) return;

    const sens = company.redactionSensitivity as 'conservative' | 'balanced' | 'aggressive';
    const sev = severity as 'HIGH' | 'MEDIUM' | 'LOW';

    if (!shouldAlert(sens, sev)) return;

    await sendSeverityAlert({
      employeeName,
      employeeEmail,
      severity: sev,
      detectionType,
      payload,
      status,
      companyName: company.company,
      reportEmails: company.reportEmails,
    });
  } catch (err: unknown) {
    console.error('dispatchAlertIfNeeded failed', err instanceof Error ? err.message : err);
  }
}

export async function GET(req: Request) {
  try {
    const decoded = verifyAuthHeader(req);

    const { searchParams } = new URL(req.url);
    const parsedQuery = getLogQuerySchema.safeParse({
      employeeId: searchParams.get('employeeId') ?? undefined,
      limit: searchParams.get('limit') ?? undefined,
    });

    if (!parsedQuery.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters' },
        { status: 400 },
      );
    }

    const { employeeId, limit } = parsedQuery.data;

    const employees: Array<{ id: string; name: string; email: string }> =
      await prisma.employee.findMany({
      where: { companyId: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    if (employees.length === 0) {
      return NextResponse.json({ success: true, logs: [] });
    }

    const employeeIdSet = new Set(employees.map((employee) => employee.id));
    if (employeeId && !employeeIdSet.has(employeeId)) {
      return NextResponse.json(
        { error: 'Employee is not in your organization' },
        { status: 403 },
      );
    }

    const logs: Array<{
      id: string;
      employeeId: string;
      payload: string;
      type: string;
      detectionType: string[];
      probability: number;
      status: string;
      severity: string;
      createdAt: Date;
    }> = await prisma.activityLog.findMany({
      where: employeeId
        ? { employeeId }
        : {
            employeeId: {
              in: [...employeeIdSet],
            },
          },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    const employeeMap = new Map(
      employees.map((employee) => [employee.id, { name: employee.name, email: employee.email }]),
    );

    const hydratedLogs = logs.map((log) => ({
      ...log,
      employee: employeeMap.get(log.employeeId) ?? null,
    }));

    return NextResponse.json({ success: true, logs: hydratedLogs });
  } catch (err: unknown) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: normalizeError(err) }, { status: 500 });
  }
}
