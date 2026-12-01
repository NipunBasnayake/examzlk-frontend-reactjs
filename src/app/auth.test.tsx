import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, test, vi } from 'vitest';

const authState = vi.hoisted(() => ({ token: null as string | null, ready: true }));
vi.mock('../app/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../app/auth')>();
  return { ...actual, useAuth: () => authState };
});

import { RequireAuth } from '../app/auth';

beforeEach(() => {
  authState.token = null;
  authState.ready = true;
});

function renderProtectedRoute() {
  return render(
    <MemoryRouter initialEntries={['/private']}>
      <Routes>
        <Route path="/private" element={<RequireAuth><p>Private workspace</p></RequireAuth>} />
        <Route path="/login" element={<p>Sign-in page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

test('redirects unauthenticated users away from protected workspace routes', () => {
  renderProtectedRoute();
  expect(screen.getByText('Sign-in page')).toBeInTheDocument();
  expect(screen.queryByText('Private workspace')).not.toBeInTheDocument();
});

test('renders protected content for an authenticated user', () => {
  authState.token = 'access-token';
  renderProtectedRoute();
  expect(screen.getByText('Private workspace')).toBeInTheDocument();
});

test('shows a loading state while the authentication session is being restored', () => {
  authState.ready = false;
  renderProtectedRoute();
  expect(screen.getByText('Checking your session…')).toBeInTheDocument();
});
