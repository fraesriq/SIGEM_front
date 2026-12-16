import { expect, test, vi } from 'vitest';
import { canAccess, effectiveSession, initialView } from '../src/context/effectiveSession';
import type { AuthUser } from '../src/modules/auth/types/auth.types';

const worker: AuthUser = { id: 3, nombre: 'Test', email: 'test@example.invalid',
  empresa: 'Demo', rol: 'VENTAS', rolNombre: 'Ventas', permisos: ['ventas:ver'] };

function fixture() {
  let view = initialView, token = 'first';
  const load = vi.fn(async (_: string) => worker);
  const discard = vi.fn(), remember = vi.fn();
  const session = effectiveSession({ load, discard, remember, token: () => token, publish: v => { view = v; } });
  return { session, load, discard, remember, view: () => view, rotate: () => { token = 'second'; } };
}

test('a new visit waits for verification; overlapping focus uses the same lookup', async () => {
  const f = fixture();
  await f.session.refresh('home', 'visit');
  const visit = f.session.refresh('sales', 'visit');
  expect(f.view().key).toBeNull();
  expect(f.session.refresh('sales', 'focus')).toBe(visit);
  await visit;
  expect(f.view()).toMatchObject({ key: 'sales', user: worker });
  expect(f.load).toHaveBeenCalledTimes(2);
  expect(f.discard).toHaveBeenCalledTimes(1);
});

test('denial withholds access until rechecked; refreshed grants decide route access', async () => {
  const f = fixture();
  await f.session.refresh('sales', 'visit');
  f.load.mockResolvedValue({ ...worker, permisos: [] });
  const denied = f.session.refresh('sales', 'denial');
  expect(f.view().key).toBeNull();
  expect(f.discard).toHaveBeenCalledTimes(2);
  await denied;
  expect(canAccess(f.view(), 'sales', 'ventas:ver')).toBe(false);
  await f.session.refresh('sales', 'focus');
  expect(canAccess(f.view(), 'sales', 'ventas:ver')).toBe(false);
  f.load.mockResolvedValue({ ...worker, permisos: ['ventas:ver', 'ventas:crear'] });
  await f.session.refresh('sales', 'focus');
  expect(canAccess(f.view(), 'sales', 'ventas:ver')).toBe(true);
  expect(f.view().user?.permisos).toContain('ventas:crear');
  expect(f.discard).toHaveBeenCalledTimes(3);
});

test('after token rotation an older lookup cannot overwrite the new session', async () => {
  const f = fixture();
  let finish!: (user: AuthUser) => void;
  f.load.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  const previous = f.session.refresh('home', 'visit');
  f.rotate(); f.session.clear();
  f.load.mockResolvedValue({ ...worker, id: 4, permisos: [] });
  await f.session.refresh('home', 'visit');
  finish(worker);
  await expect(previous).rejects.toThrow();
  expect(f.view().user).toMatchObject({ id: 4, permisos: [] });
  expect(f.remember).not.toHaveBeenCalledWith(worker);
});

test('a failed profile refresh clears verified data and offers a new check', async () => {
  const f = fixture();
  await f.session.refresh('sales', 'visit');
  f.load.mockRejectedValueOnce(new Error('offline'));
  await expect(f.session.refresh('sales', 'focus')).rejects.toThrow('offline');
  expect(f.view()).toMatchObject({ user: null, failed: true });
  expect(f.remember).toHaveBeenLastCalledWith(null);
  expect(f.discard).toHaveBeenCalledTimes(2);
  await f.session.refresh('sales', 'change');
  expect(f.view()).toMatchObject({ user: worker, failed: false });
});
