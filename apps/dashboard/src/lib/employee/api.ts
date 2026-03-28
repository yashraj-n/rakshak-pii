import { getJwt } from '@/lib/auth/token';
import type { AuthError } from '@/lib/auth/types';
import type {
  CreateEmployeeResponse,
  EmployeeCreateInput,
  EmployeesResponse,
  UpdateDomainsInput,
  UpdateDomainsResponse,
} from './types';

async function handleResponse<T>(response: Response): Promise<T> {
  const body: T | AuthError = await response.json();

  if (!response.ok) {
    throw new Error((body as AuthError).error ?? 'Request failed');
  }

  return body as T;
}

function getAuthHeader(): { Authorization: string } {
  const token = getJwt();
  if (!token) {
    throw new Error('Not authenticated');
  }
  return { Authorization: `Bearer ${token}` };
}

export async function fetchEmployees(): Promise<EmployeesResponse> {
  const response = await fetch('/api/admin/employee', {
    headers: getAuthHeader(),
  });

  return handleResponse<EmployeesResponse>(response);
}

export async function createEmployee(
  input: EmployeeCreateInput,
): Promise<CreateEmployeeResponse> {
  const response = await fetch('/api/admin/employee', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(input),
  });

  return handleResponse<CreateEmployeeResponse>(response);
}

export async function updateEmployeeDomains(
  input: UpdateDomainsInput,
): Promise<UpdateDomainsResponse> {
  const response = await fetch('/api/admin/employee/domains', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(input),
  });

  return handleResponse<UpdateDomainsResponse>(response);
}

