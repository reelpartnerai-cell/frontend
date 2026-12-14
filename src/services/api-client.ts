import axios, { AxiosError, type AxiosRequestConfig, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import type { ApiErrorBody, ApiResponse, FieldError, Page, PaginatedResponse } from '@/types/api';

/** Normalised error thrown by every service call. UI code never touches AxiosError directly. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly errors: FieldError[] = [],
    public readonly isNetworkError = false,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** field -> first message, convenient for react-hook-form's setError. */
  get fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const e of this.errors) out[e.field] ??= e.message;
    return out;
  }
}

export const AUTH_EXPIRED_EVENT = 'rp:auth-expired';
const CSRF_COOKIE = 'rp_csrf';
const SAFE_METHODS = new Set(['get', 'head', 'options']);
const NO_REFRESH_PATHS = ['/auth/login', '/auth/refresh', '/auth/logout'];

export const apiClient = axios.create({
  baseURL: env.apiUrl,
  timeout: 20_000,
  withCredentials: true, // the session lives in HTTP-only cookies; JS never sees a token
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : undefined;
}

// ── request: echo the CSRF cookie in a header for state-changing calls (double-submit) ──
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (!SAFE_METHODS.has((config.method ?? 'get').toLowerCase())) {
    const token = readCookie(CSRF_COOKIE);
    if (token) config.headers.set('X-CSRF-Token', token);
  }
  return config;
});

// ── response: transparent single-flight token refresh + consistent error shape ──
let refreshing: Promise<void> | null = null;

function refreshSession(): Promise<void> {
  refreshing ??= apiClient
    .post('/auth/refresh')
    .then(() => undefined)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    const e = error as AxiosError<ApiErrorBody>;
    if (!e.response) {
      const timeout = e.code === 'ECONNABORTED';
      return new ApiError(timeout ? 'The request timed out. Please try again.' : 'Cannot reach the server. Please check your connection and try again.', 0, [], true);
    }
    const body = e.response.data;
    const message = body && typeof body === 'object' && typeof body.message === 'string' ? body.message : 'Something went wrong. Please try again.';
    return new ApiError(message, e.response.status, body?.errors ?? []);
  }
  return new ApiError(error instanceof Error ? error.message : 'Unexpected error', 500);
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    const url = original?.url ?? '';
    if (error.response?.status === 401 && original && !original._retried && !NO_REFRESH_PATHS.some((p) => url.includes(p))) {
      original._retried = true;
      try {
        await refreshSession();
        return apiClient(original);
      } catch {
        if (typeof window !== 'undefined') window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
      }
    }
    throw toApiError(error);
  },
);

// ── typed helpers: services receive `data` directly ──
const unwrap = async <T>(p: Promise<AxiosResponse<ApiResponse<T>>>): Promise<T> => (await p).data.data;

export const api = {
  get: <T>(url: string, config?: AxiosRequestConfig) => unwrap<T>(apiClient.get(url, config)),
  post: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) => unwrap<T>(apiClient.post(url, body, config)),
  patch: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) => unwrap<T>(apiClient.patch(url, body, config)),
  delete: <T = void>(url: string, config?: AxiosRequestConfig) => unwrap<T>(apiClient.delete(url, config)),
  page: async <T>(url: string, params?: Record<string, unknown>): Promise<Page<T>> => {
    const res = await apiClient.get<PaginatedResponse<T>>(url, { params });
    return { items: res.data.data, meta: res.data.meta };
  },
};
