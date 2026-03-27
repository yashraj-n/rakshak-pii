import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  MeResponse,
  AuthError,
} from './types';
import { getJwt } from './token';

async function handleResponse<T>(response: Response): Promise<T> {
  const body: T | AuthError = await response.json();

  if (!response.ok) {
    throw new Error((body as AuthError).error ?? 'Request failed');
  }

  return body as T;
}

export async function login(data: LoginRequest): Promise<LoginResponse> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  return handleResponse<LoginResponse>(response);
}

export async function register(data: RegisterRequest): Promise<RegisterResponse> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  return handleResponse<RegisterResponse>(response);
}

export async function fetchMe(): Promise<MeResponse> {
  const token = getJwt();

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });

  return handleResponse<MeResponse>(response);
}
