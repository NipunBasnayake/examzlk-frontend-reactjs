import { beforeEach, describe, expect, test, vi } from 'vitest';
import { ApiError, apiRequest, setAccessToken } from './client';

const fetchMock = vi.fn();

function response(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  setAccessToken(null);
});

describe('apiRequest authentication retry behavior', () => {
  test('does not refresh after a failed login', async () => {
    fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/csrf')) return Promise.resolve(response(200, { csrfToken: 'csrf-token' }));
      if (url.endsWith('/auth/login')) return Promise.resolve(response(401, { statusCode: 401, message: 'Invalid credentials' }));
      throw new Error(`Unexpected request: ${url}`);
    });

    await expect(apiRequest('/auth/login', { method: 'POST', body: '{}' }))
      .rejects.toMatchObject({ status: 401, message: 'Invalid credentials' });
    expect(fetchMock.mock.calls.map(([input]) => String(input))).not.toContain(expect.stringContaining('/auth/refresh'));
  });

  test('refreshes once for an expired access token and retries the protected request', async () => {
    setAccessToken('expired-access-token');
    let protectedCalls = 0;
    fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/csrf')) return Promise.resolve(response(200, { csrfToken: 'csrf-token' }));
      if (url.endsWith('/auth/refresh')) return Promise.resolve(response(200, { accessToken: 'new-access-token' }));
      if (url.endsWith('/tenants')) return Promise.resolve(++protectedCalls === 1 ? response(401, { message: 'Authentication required' }) : response(200, []));
      throw new Error(`Unexpected request: ${url}`);
    });

    await expect(apiRequest('/tenants')).resolves.toEqual([]);
    expect(fetchMock.mock.calls.filter(([input]) => String(input).endsWith('/auth/refresh'))).toHaveLength(1);
    expect(protectedCalls).toBe(2);
  });

  test('rejects an unavailable refresh without retrying the refresh endpoint', async () => {
    setAccessToken('expired-access-token');
    fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/csrf')) return Promise.resolve(response(200, { csrfToken: 'csrf-token' }));
      if (url.endsWith('/auth/refresh')) return Promise.resolve(response(401, { message: 'Refresh authentication required' }));
      if (url.endsWith('/tenants')) return Promise.resolve(response(401, { message: 'Authentication required' }));
      throw new Error(`Unexpected request: ${url}`);
    });

    await expect(apiRequest('/tenants')).rejects.toBeInstanceOf(ApiError);
    expect(fetchMock.mock.calls.filter(([input]) => String(input).endsWith('/auth/refresh'))).toHaveLength(1);
  });
});
