import { expect, test, vi } from 'vitest';
import { api } from '../src/services/api';
import { purchasesService } from '../src/modules/purchases/services/purchases.service';
import { inventoryService } from '../src/modules/inventory/services/inventory.service';
import { totalesCompra } from '../src/modules/purchases/totales';

vi.mock('../src/services/api', () => ({ api: { post: vi.fn().mockResolvedValue({ data: {} }), get: vi.fn().mockResolvedValue({ data: [] }) } }));
test('direct purchase previews net, VAT and total and resends the same confirmation', async () => {
  const lineas = [{ productoId: 5, cantidad: 20, costoUnitario: 100 }];
  expect(totalesCompra(lineas)).toEqual({ neto: 2000, iva: 380, total: 2380 });
  expect(totalesCompra([{ cantidad: 0.5, costoUnitario: 0.01 }])).toEqual({ neto: 0.01, iva: 0, total: 0.01 });
  const body = { confirmacionId: 'f456272d-033a-4014-8130-9cbeca7937bd', proveedorId: 7, condicionPago: 'PENDIENTE' as const, lineas };
  await purchasesService.confirmarCompra(body);
  await purchasesService.confirmarCompra(body);
  await purchasesService.getCompras();
  expect(api.post).toHaveBeenNthCalledWith(1, '/compras', body);
  expect(api.post).toHaveBeenNthCalledWith(2, '/compras', body);
  expect(api.get).toHaveBeenCalledWith('/compras');
});
test('physical count keeps original observation, explicit zero and reason', async () => {
  const body = { productoId: 7, version: '8:19', cantidadSistema: 2, cantidadContada: 0, motivo: 'Merma' };
  await inventoryService.ajustarConteo(body);
  expect(api.post).toHaveBeenCalledWith('/conteos/ajustar', body);
});
