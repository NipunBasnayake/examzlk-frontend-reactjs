import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { apiRequest, setAccessToken, setWorkspaceId } from '../services/api/client';

export type Workspace = { id: string; name: string; slug: string; status: string };
export type WorkspaceContext = { tenant: Workspace; membership: { id: string; status: string }; roles: string[]; permissions: string[]; version: number };
type AuthContextValue = { token: string | null; ready: boolean; workspace: Workspace | null; workspaceContext: WorkspaceContext | null; workspaces: Workspace[]; login: (input: { email: string; password: string }) => Promise<void>; register: (input: { email: string; password: string; displayName: string }) => Promise<unknown>; loadWorkspaces: () => Promise<Workspace[]>; selectWorkspace: (id: string) => Promise<WorkspaceContext>; clearWorkspace: () => void; logout: () => Promise<void> };
const AuthContext = createContext<AuthContextValue | null>(null);
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('examz-auth');

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [workspaceContext, setWorkspaceContext] = useState<WorkspaceContext | null>(null);
  useEffect(() => { let active = true; apiRequest<{ accessToken: string }>('/auth/refresh').then((data) => { if (active) { setAccessToken(data.accessToken); setToken(data.accessToken); } }).catch(() => undefined).finally(() => active && setReady(true)); const onMessage = (event: MessageEvent) => { if (event.data === 'logout') { setAccessToken(null); setToken(null); setWorkspaceId(null); setWorkspace(null); setWorkspaceContext(null); setWorkspaces([]); } }; channel?.addEventListener('message', onMessage); return () => { active = false; channel?.removeEventListener('message', onMessage); }; }, []);
  const value = useMemo<AuthContextValue>(() => ({ token, ready, workspace, workspaceContext, workspaces,
    login: async (input) => { const data = await apiRequest<{ accessToken: string }>('/auth/login', { method: 'POST', body: JSON.stringify(input), headers: { 'Content-Type': 'application/json' } }); setAccessToken(data.accessToken); setToken(data.accessToken); setWorkspaceId(null); setWorkspace(null); setWorkspaceContext(null); },
    register: (input) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(input), headers: { 'Content-Type': 'application/json' } }),
    loadWorkspaces: async () => { const data = await apiRequest<Workspace[]>('/tenants'); setWorkspaces(data); return data; },
    selectWorkspace: async (id) => { setWorkspace(null); setWorkspaceContext(null); setWorkspaceId(null); const context = await apiRequest<WorkspaceContext>('/tenants/context', { headers: { 'X-Workspace-Id': id } }); if (!context.tenant?.id || context.membership?.status !== 'ACTIVE') throw new Error('Workspace is not available'); setWorkspaceId(id); setWorkspace(context.tenant); setWorkspaceContext(context); return context; },
    clearWorkspace: () => { setWorkspaceId(null); setWorkspace(null); setWorkspaceContext(null); },
    logout: async () => { await apiRequest('/auth/logout', { method: 'POST' }).catch(() => undefined); setAccessToken(null); setToken(null); setWorkspaceId(null); setWorkspace(null); setWorkspaceContext(null); setWorkspaces([]); channel?.postMessage('logout'); },
  }), [ready, token, workspace, workspaceContext, workspaces]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used inside AuthProvider'); return value; }
export function useOptionalAuth() { return useContext(AuthContext); }
export function RequireAuth({ children }: { children: ReactNode }) { const { token, ready } = useAuth(); const location = useLocation(); if (!ready) return <div className="auth-loading">Checking your session…</div>; return token ? <>{children}</> : <Navigate to="/login" replace state={{ from: location.pathname }} />; }
export function RequireWorkspace({ children }: { children: ReactNode }) { const { workspace, ready } = useAuth(); if (!ready) return <div className="auth-loading">Loading workspace…</div>; return workspace ? <>{children}</> : <Navigate to="/select-workspace" replace />; }
