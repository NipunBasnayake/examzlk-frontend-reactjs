import { config } from '../../config/env';
export class ApiError extends Error { constructor(public readonly status: number, message: string) { super(message); } }
export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController(); const timer = window.setTimeout(() => controller.abort(), 8000);
  try { const response = await fetch(config.apiBaseUrl + path, { ...options, signal: controller.signal, headers: { Accept: 'application/json', ...options.headers } }); if (!response.ok) throw new ApiError(response.status, 'API request failed'); return await response.json() as T; } finally { window.clearTimeout(timer); }
}
