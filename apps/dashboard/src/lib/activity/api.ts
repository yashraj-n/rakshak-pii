import { getJwt } from '@/lib/auth/token';
import type { AuthError } from '@/lib/auth/types';
import type { ActivityLogsParams, ActivityLogsResponse } from './types';

function getAuthHeader(): { Authorization: string } {
  const token = getJwt();
  if (!token) {
    throw new Error('Not authenticated');
  }
  return { Authorization: `Bearer ${token}` };
}

export async function fetchActivityLogs(
  params?: ActivityLogsParams,
): Promise<ActivityLogsResponse> {
  const searchParams = new URLSearchParams();

  if (params?.employeeId) {
    searchParams.set('employeeId', params.employeeId);
  }
  if (params?.limit) {
    searchParams.set('limit', String(params.limit));
  }

  const qs = searchParams.toString();
  const url = `/api/log${qs ? `?${qs}` : ''}`;

  const response = await fetch(url, {
    headers: getAuthHeader(),
  });

  const body: ActivityLogsResponse | AuthError = await response.json();

  if (!response.ok) {
    throw new Error((body as AuthError).error ?? 'Failed to fetch activity logs');
  }

  return body as ActivityLogsResponse;
}
