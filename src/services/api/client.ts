import { config } from '../../config/env';
export const AUTH_INVALIDATED_EVENT = 'examz-auth-invalidated';
export class ApiError extends Error { constructor(public readonly status: number, message: string, public readonly requestId?: string) { super(message); } }
let accessToken: string | null = null;
let workspaceId: string | null = null;
let refreshInFlight: Promise<string | null> | null = null;
export function setAccessToken(token: string | null) { accessToken = token; }
export function setWorkspaceId(id: string | null) { workspaceId = id; }
export function clearAuthState() { accessToken = null; workspaceId = null; if (typeof window !== 'undefined') window.dispatchEvent(new Event(AUTH_INVALIDATED_EVENT)); }
function readCookie(name: string) { return document.cookie.split('; ').find((entry) => entry.startsWith(`${name}=`))?.slice(name.length + 1) ?? null; }
async function ensureCsrf() { const current = readCookie('examz_csrf'); if (current) return current; const response = await fetch(config.apiBaseUrl + '/auth/csrf', { credentials: 'include', headers: { Accept: 'application/json' } }); if (!response.ok) return null; const data = await response.json() as { csrfToken: string }; return data.csrfToken; }
async function refreshAccessToken() { if (!refreshInFlight) refreshInFlight = (async () => { const csrf = await ensureCsrf(); const response = await fetch(config.apiBaseUrl + '/auth/refresh', { method:'POST', credentials:'include', headers:{ Accept:'application/json', ...(csrf ? { 'X-CSRF-Token': csrf } : {}), 'X-Refresh-Request-Id': typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random()}` } }); if (!response.ok) return null; const data=await response.json() as {accessToken:string}; accessToken=data.accessToken; return accessToken; })().catch(()=>null).finally(()=>{refreshInFlight=null;}); return refreshInFlight; }
async function readApiError(response: Response) {
  const body = await response.json().catch(() => null) as { message?: string | string[]; requestId?: string } | null;
  const message = Array.isArray(body?.message) ? body.message.join(' ') : body?.message;
  return new ApiError(response.status, message || `API request failed (${response.status})`, body?.requestId);
}
function canRefresh(path: string) { return Boolean(accessToken) && path !== '/auth/refresh' && !path.startsWith('/auth/'); }
export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController(); const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    const method = options.method?.toUpperCase() ?? 'GET';
    const csrf = method !== 'GET' && path !== '/auth/csrf' ? await ensureCsrf() : null;
    const headers={ Accept:'application/json', ...(accessToken ? { Authorization:`Bearer ${accessToken}` } : {}), ...(workspaceId ? { 'X-Workspace-Id': workspaceId } : {}), ...(csrf ? { 'X-CSRF-Token': csrf } : {}), ...options.headers };
    let response=await fetch(config.apiBaseUrl+path,{...options,credentials:'include',signal:controller.signal,headers});
    if(response.status===401 && canRefresh(path)) {
      const token=await refreshAccessToken();
      if(token) {
        const refreshedCsrf = readCookie('examz_csrf');
        response=await fetch(config.apiBaseUrl+path,{...options,credentials:'include',signal:controller.signal,headers:{...headers,Authorization:`Bearer ${token}`,...(refreshedCsrf ? { 'X-CSRF-Token': refreshedCsrf } : {})} });
      }
      else clearAuthState();
    }
    if(!response.ok) throw await readApiError(response);
    return response.status===204?undefined as T:await response.json() as T;
  } catch(error){if(error instanceof ApiError)throw error;throw new ApiError(0,error instanceof DOMException&&error.name==='AbortError'?'API request timed out':'Unable to reach API');} finally{window.clearTimeout(timer);}
}
