import { afterEach, expect, test, vi } from 'vitest';
import { AxiosError, type AxiosResponse } from 'axios';
import { authService } from '../src/modules/auth/services/auth.service';
import { api } from '../src/services/api';

afterEach(() => vi.unstubAllGlobals());

const profile = {
  id: 1, nombre: 'Test', email: 'worker@example.invalid', rol: 'VENTAS',
  rolNombre: 'Ventas', empresa: 'Demo', permisos: ['ventas:ver'],
};

test('refresh loads the current effective profile with the existing session', async () => {
  vi.stubGlobal('sessionStorage', { getItem: () => 'current' });
  const previous = api.defaults.adapter;
  api.defaults.adapter = async config => {
    expect(config.method).toBe('get');
    expect(api.getUri(config)).toMatch(/\/users\/me\?permisos=1$/);
    expect(config.headers.Authorization).toBe('Bearer current');
    return { config, status: 200, statusText: 'OK', headers: {}, data: { success: true, data: profile } };
  };
  try { expect(await authService.effectiveUser('current')).toEqual(profile); }
  finally { api.defaults.adapter = previous; }
});

test('an incomplete profile cannot authorize a restored session', async () => {
  vi.stubGlobal('sessionStorage', { getItem: () => 'current' });
  const previous = api.defaults.adapter;
  api.defaults.adapter = async config => ({
    config, status: 200, statusText: 'OK', headers: {}, data: { id: 1, permisos: ['ventas:ver'] },
  });
  try { await expect(authService.effectiveUser('current')).rejects.toThrow(); }
  finally { api.defaults.adapter = previous; }
});

test.each([
  [403, '/ventas', false, 'auth:denied'],
  [403, '/users/me', false, null],
  [401, '/users/me', false, 'auth:logout'],
  [401, '/ventas', true, null],
  [403, '/ventas', true, null],
] as const)('status %i on %s (rotated: %s) emits %s', async (status, url, rotate, event) => {
  let token = 'current';
  const dispatchEvent = vi.fn();
  vi.stubGlobal('sessionStorage', { getItem: () => token });
  vi.stubGlobal('window', { dispatchEvent });
  const previous = api.defaults.adapter;
  api.defaults.adapter = async config => {
    if (rotate) token = 'next';
    throw new AxiosError('Denied', undefined, config, undefined, { status } as AxiosResponse);
  };
  try {
    await expect(api.get(url)).rejects.toThrow();
    expect(dispatchEvent.mock.calls.map(([e]) => e.type)).toEqual(event ? [event] : []);
  } finally { api.defaults.adapter = previous; }
});

test('logout retains its own authorization and a rejected logout does not trigger another logout', async () => {
  let token: string | null = 'synthetic-session';
  const dispatchEvent = vi.fn();
  vi.stubGlobal('sessionStorage', { getItem: () => token });
  vi.stubGlobal('window', { dispatchEvent });
  let authorization: unknown;
  const previousAdapter = api.defaults.adapter;
  api.defaults.adapter = async config => {
    authorization = config.headers.Authorization;
    throw new AxiosError('Unauthorized', undefined, config, undefined, { status: 401 } as AxiosResponse);
  };
  try {
    const request = authService.logout();
    token = null;
    await request;
    expect(authorization).toBe('Bearer synthetic-session');
    expect(dispatchEvent).not.toHaveBeenCalled();
  } finally { api.defaults.adapter = previousAdapter; }
});
