import jwt from 'jsonwebtoken';

export interface JwtPayload {
  id: string;
  email: string;
  fullName: string;
  company: string;
}

export class HttpError extends Error {
  public readonly status: number;

  public constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not set');
  }
  return secret;
}

export function normalizeError(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  return 'An unexpected error occurred';
}

export function verifyAuthHeader(req: Request): JwtPayload {
  const authHeader = req.headers.get('authorization');

  if (!authHeader?.startsWith('Bearer ')) {
    throw new HttpError(401, 'Authorization token is required');
  }

  const token = authHeader.slice(7);

  try {
    return jwt.verify(token, getJwtSecret()) as JwtPayload;
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
}
