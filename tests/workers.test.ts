import { beforeEach, expect, test, vi } from 'vitest';
import { adminService } from '../src/modules/admin/services/admin.service';
import { api } from '../src/services/api';

vi.mock('../src/services/api', () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));
beforeEach(() => vi.clearAllMocks());

test('list and create use the enterprise worker resource', async () => {
  const worker = { nombre: 'Test Worker', email: 'worker@example.test', rol: 'VENTAS' as const, password: 'test-only-password' };
  vi.mocked(api.get).mockResolvedValue({ data: [] });
  vi.mocked(api.post).mockResolvedValue({ data: { id: 10 } });
  expect(await adminService.getUsuarios()).toEqual([]);
  expect(api.get).toHaveBeenCalledWith('/usuarios');
  expect(await adminService.createUsuario(worker)).toEqual({ id: 10 });
  expect(api.post).toHaveBeenCalledWith('/usuarios', worker);
});

test('edit sends basic fields and role, never the initial password', async () => {
  const basic = { nombre: 'Updated Worker', email: 'updated@example.test', rol: 'BODEGA' as const };
  vi.mocked(api.patch).mockResolvedValue({ data: { ok: true } });
  expect(await adminService.updateUsuario(10, { ...basic, ...{ password: 'not-for-edit' } })).toEqual({ ok: true });
  expect(api.patch).toHaveBeenCalledWith('/usuarios/10', basic);
});

test('deactivate keeps the worker record', async () => {
  vi.mocked(api.patch).mockResolvedValue({ data: { ok: true } });
  await adminService.setActivo(10, false);
  expect(api.patch).toHaveBeenCalledWith('/usuarios/10', { activo: false });
});
