const TOKEN_KEY = 'cipathon_jwt';

export function getJwt(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
}

export function setJwt(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearJwt(): void {
  localStorage.removeItem(TOKEN_KEY);
}
