import { expect, test, vi } from 'vitest';
import { AxiosError, type AxiosResponse } from 'axios';
import { api } from '../src/services/api';
import { effectiveSession, initialView, canAccess } from '../src/context/effectiveSession';
import type { AuthUser } from '../src/modules/auth/types/auth.types';

test('an optional inventory denial does not revoke the verified purchases visit', async () => {
  const user: AuthUser = { id: 3, nombre: 'Worker', email: 'w@example.invalid', empresa: 'A',
    rol: 'ADMINISTRATIVO', rolNombre: 'Administrativo', permisos: ['compras:ver', 'compras:crear'] };
  let view = initialView;
  const load = vi.fn(async () => user), discard = vi.fn();
  const session = effectiveSession({ token: () => 'session', load,
    remember: () => {}, discard, publish: v => { view = v; } });
  await session.refresh('purchases', 'visit');
  let checked: Promise<AuthUser> | undefined;
  vi.stubGlobal('sessionStorage', { getItem: () => 'session' });
  vi.stubGlobal('window', { dispatchEvent: (e: Event) => {
    if (e.type === 'auth:denied') checked = session.refresh('purchases', 'denial');
  } });
  try {
    const deniedRequest = () => api.get('/productos', { adapter: async config => {
      throw new AxiosError('Forbidden', undefined, config, undefined, { status: 403 } as AxiosResponse);
    } });
    await expect(deniedRequest()).rejects.toThrow('Forbidden');
    await checked;
    expect(view.user?.permisos).toContain('compras:ver');
    expect(canAccess(view, 'purchases', 'compras:ver')).toBe(true);
    expect(canAccess(view, 'purchases', 'inventario:ver')).toBe(false);
    const revision = view.revision;
    await expect(deniedRequest()).rejects.toThrow('Forbidden');
    await checked;
    expect(view.revision).toBe(revision);
    expect(load).toHaveBeenCalledTimes(2);
    expect(discard).toHaveBeenCalledTimes(2);
    // A subsequent success ends the denied streak for that resource.
    await api.get('/productos', { adapter: async config => ({
      config, status: 200, statusText: 'OK', headers: {}, data: [],
    }) });
    await expect(deniedRequest()).rejects.toThrow('Forbidden');
    await checked;
    expect(load).toHaveBeenCalledTimes(3);
    expect(discard).toHaveBeenCalledTimes(3);
  } finally { vi.unstubAllGlobals(); }
});
