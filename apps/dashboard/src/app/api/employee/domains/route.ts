import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

/**
 * GET /api/employee/domains?code=<enterpriseCode>
 * 
 * Returns the allowed domains for an employee identified by their enterprise code.
 * Used by the browser extension to check if the current site should be bypassed.
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.json(
        { error: 'Enterprise code is required (query param: code)' },
        { status: 400 },
      );
    }

    const employee = await prisma.employee.findUnique({
      where: { enterpriseCode: code },
      select: { id: true, allowedDomains: true },
    });

    if (!employee) {
      return NextResponse.json(
        { error: 'Invalid enterprise code' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      allowedDomains: employee.allowedDomains,
    });
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
