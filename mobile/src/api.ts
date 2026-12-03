export type AuthUser = {
  id: string;
  name: string;
  username: string;
  email: string;
  baseCurrency: string;
};

export type AuthResponse = { user: AuthUser; token: string };

const apiBaseUrl = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });
  const responseText = await response.text();
  let body: { error?: string } & T = {} as { error?: string } & T;
  try {
    body = JSON.parse(responseText) as { error?: string } & T;
  } catch {
    // Vercel and other proxies may return plain text for 5xx responses.
  }
  if (!response.ok) {
    if (response.status >= 500) throw new Error('The finance server is temporarily unavailable. Please try again shortly.');
    throw new Error(body.error ?? 'Something went wrong. Please try again.');
  }
  return body as T;
}

export const api = {
  register: (input: { username: string; email: string; password: string }) => request<AuthResponse>('/api/auth/register', { method: 'POST', body: JSON.stringify({ ...input, name: input.username }) }),
  login: (input: { email: string; password: string }) => request<AuthResponse>('/api/auth/login', { method: 'POST', body: JSON.stringify(input) }),
  me: (token: string) => request<{ user: AuthUser }>('/api/auth/me', {}, token),
};

export { apiBaseUrl };
