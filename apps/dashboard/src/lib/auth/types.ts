export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  company: string;
}

export interface LoginResponse {
  success: true;
  token: string;
  user: AuthUser;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  company: string;
}

export interface RegisterResponse {
  success: true;
  message: string;
  verifyLink?: string;
}

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  company: string;
  isVerified: boolean;
  reportEmails: string[];
  redactionSensitivity: string;
  createdAt: string;
}

export interface MeResponse {
  success: true;
  user: CurrentUser;
}

export interface AuthError {
  error: string;
}
