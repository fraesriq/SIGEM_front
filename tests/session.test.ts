import { afterEach, expect, test, vi } from 'vitest';
import { AxiosError, type AxiosResponse } from 'axios';
import { authService } from '../src/modules/auth/services/auth.service';
import { api } from '../src/services/api';

afterEach(() => vi.unstubAllGlobals());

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
