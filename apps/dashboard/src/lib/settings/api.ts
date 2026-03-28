import { getJwt } from '@/lib/auth/token';
import type { AuthError } from '@/lib/auth/types';
import type { SettingsResponse, UpdateSettingsRequest } from './types';

function getAuthHeader(): { Authorization: string } {
  const token = getJwt();
  if (!token) {
    throw new Error('Not authenticated');
  }
  return { Authorization: `Bearer ${token}` };
}

export async function fetchSettings(): Promise<SettingsResponse> {
  const response = await fetch('/api/admin/settings', {
    headers: getAuthHeader(),
  });

  const body: SettingsResponse | AuthError = await response.json();

  if (!response.ok) {
    throw new Error((body as AuthError).error ?? 'Failed to fetch settings');
  }

  return body as SettingsResponse;
}

export async function updateSettings(
  data: UpdateSettingsRequest,
): Promise<SettingsResponse> {
  const response = await fetch('/api/admin/settings', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify(data),
  });

  const body: SettingsResponse | AuthError = await response.json();

  if (!response.ok) {
    throw new Error((body as AuthError).error ?? 'Failed to update settings');
  }

  return body as SettingsResponse;
}

export async function triggerManualDigest(): Promise<{
  success: true;
  employeesInvolved: number;
  totalIncidents: number;
  timestamp: string;
}> {
  const response = await fetch('/api/admin/settings/send-digest', {
    method: 'POST',
    headers: getAuthHeader(),
  });

  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.error ?? 'Failed to trigger digest');
  }

  return body;
}
