import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { AxiosError } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, apiClient, ApiError, AUTH_EXPIRED_EVENT } from '@/services/api-client';

type Handler = (config: InternalAxiosRequestConfig) => { status: number; data: unknown };
let calls: InternalAxiosRequestConfig[] = [];

function mock(handler: Handler) {
  calls = [];
  const adapter: AxiosAdapter = async (config) => {
    calls.push(config);
    const { status, data } = handler(config);
    const res = { data, status, statusText: '', headers: {}, config } as AxiosResponse;
    if (status >= 400) throw new AxiosError('fail', String(status), config, null, res);
    return res;
  };
  apiClient.defaults.adapter = adapter;
}

beforeEach(() => {
  document.cookie = 'rp_csrf=; Max-Age=0';
});
afterEach(() => vi.restoreAllMocks());

describe('api client', () => {
  it('unwraps { success, data }', async () => {
    mock(() => ({ status: 200, data: { success: true, message: 'ok', data: { hello: 'world' } } }));
    await expect(api.get('/x')).resolves.toEqual({ hello: 'world' });
  });

  it('sends cookies (credentials) with every request', async () => {
    mock(() => ({ status: 200, data: { success: true, message: '', data: null } }));
    await api.get('/x');
    expect(calls[0].withCredentials).toBe(true);
  });

  it('echoes the CSRF cookie on state-changing requests only', async () => {
    document.cookie = 'rp_csrf=abc123';
    mock(() => ({ status: 200, data: { success: true, message: '', data: null } }));
    await api.get('/x');
    await api.post('/x', {});
    await api.patch('/x', {});
    expect(calls[0].headers.get('X-CSRF-Token')).toBeFalsy();
    expect(calls[1].headers.get('X-CSRF-Token')).toBe('abc123');
    expect(calls[2].headers.get('X-CSRF-Token')).toBe('abc123');
  });

  it('turns API validation failures into ApiError with field errors', async () => {
    mock(() => ({ status: 400, data: { success: false, message: 'Validation failed', errors: [{ field: 'customerEmail', message: 'Please enter a valid email address' }] } }));
    const err = (await api.post('/enquiries', {}).catch((e: unknown) => e)) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(400);
    expect(err.fieldErrors).toEqual({ customerEmail: 'Please enter a valid email address' });
  });

  it('reports network failures in plain language', async () => {
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError('Network Error', 'ERR_NETWORK', config);
    };
    const err = (await api.get('/x').catch((e: unknown) => e)) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err.isNetworkError).toBe(true);
    expect(err.message).toMatch(/cannot reach the server/i);
  });

  it('refreshes once on 401 (single flight), then retries the original requests', async () => {
    let refreshed = false;
    mock((c) => {
      if (c.url === '/auth/refresh') {
        refreshed = true;
        return { status: 200, data: { success: true, message: '', data: null } };
      }
      return refreshed ? { status: 200, data: { success: true, message: '', data: 'ok' } } : { status: 401, data: { success: false, message: 'Authentication required' } };
    });
    const [a, b] = await Promise.all([api.get('/admin/a'), api.get('/admin/b')]);
    expect([a, b]).toEqual(['ok', 'ok']);
    expect(calls.filter((c) => c.url === '/auth/refresh')).toHaveLength(1);
  });

  it('does not loop: a failed refresh surfaces the error and announces session expiry', async () => {
    const onExpired = vi.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    mock(() => ({ status: 401, data: { success: false, message: 'nope' } }));
    const err = (await api.get('/admin/a').catch((e: unknown) => e)) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(401);
    expect(calls.filter((c) => c.url === '/auth/refresh')).toHaveLength(1);
    expect(onExpired).toHaveBeenCalled();
    window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  });

  it('never tries to refresh for the login call itself', async () => {
    mock(() => ({ status: 401, data: { success: false, message: 'Invalid email or password' } }));
    const err = (await api.post('/auth/login', {}).catch((e: unknown) => e)) as ApiError;
    expect(err.message).toBe('Invalid email or password');
    expect(calls).toHaveLength(1);
  });
});
