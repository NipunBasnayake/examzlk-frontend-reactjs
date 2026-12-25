import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { beforeEach, expect, test, vi } from 'vitest';

const api = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('../services/api/client', () => ({
  apiRequest: api.request,
  AUTH_INVALIDATED_EVENT: 'examz-auth-invalidated',
  clearAuthState: vi.fn(),
  setAccessToken: vi.fn(),
  setWorkspaceId: vi.fn(),
}));

import { AuthProvider, RequireAuth, useAuth } from './auth';

function AuthActions() {
  const { login } = useAuth();
  const navigate = useNavigate();
  return <button onClick={async () => { await login({ email: 'test@example.com', password: 'Password123!' }); navigate('/private'); }}>Authenticate</button>;
}

function renderProtectedRoute() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/private']}>
        <AuthActions />
        <Routes>
          <Route path="/private" element={<RequireAuth><p>Private workspace</p></RequireAuth>} />
          <Route path="/login" element={<p>Sign-in page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

beforeEach(() => {
  api.request.mockImplementation((path: string) => {
    if (path === '/auth/refresh') return Promise.reject(new Error('No session'));
    if (path === '/auth/login') return Promise.resolve({ accessToken: 'access-token' });
    return Promise.reject(new Error('Unexpected API request'));
  });
});

test('redirects unauthenticated users away from protected workspace routes', async () => {
  renderProtectedRoute();
  expect(await screen.findByText('Sign-in page')).toBeInTheDocument();
  expect(screen.queryByText('Private workspace')).not.toBeInTheDocument();
});

test('renders protected content for an authenticated user', async () => {
  renderProtectedRoute();
  await screen.findByText('Sign-in page');
  fireEvent.click(screen.getByRole('button', { name: 'Authenticate' }));
  expect(await screen.findByText('Private workspace')).toBeInTheDocument();
});

test('shows a loading state while the authentication session is being restored', () => {
  api.request.mockImplementation((path: string) => path === '/auth/refresh' ? new Promise(() => undefined) : Promise.reject(new Error('No session')));
  renderProtectedRoute();
  expect(screen.getByText('Checking your session…')).toBeInTheDocument();
});
