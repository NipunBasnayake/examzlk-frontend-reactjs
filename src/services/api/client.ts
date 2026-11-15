import { config } from '../../config/env';
export class ApiError extends Error { constructor(public readonly status: number, message: string) { super(message); } }
export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController(); const timer = window.setTimeout(() => controller.abort(), 8000);
  try { const response = await fetch(config.apiBaseUrl + path, { ...options, signal: controller.signal, headers: { Accept: 'application/json', ...options.headers } }); if (!response.ok) throw new ApiError(response.status, 'API request failed'); return await response.json() as T; } catch (error) { if (error instanceof ApiError) throw error; throw new ApiError(0, error instanceof DOMException && error.name === 'AbortError' ? 'API request timed out' : 'Unable to reach API'); } finally { window.clearTimeout(timer); }
}
