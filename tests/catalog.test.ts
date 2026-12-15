import { beforeEach, expect, test, vi } from 'vitest';
import { purchasesService } from '../src/modules/purchases/services/purchases.service';
import { inventoryService } from '../src/modules/inventory/services/inventory.service';
import { api } from '../src/services/api';
import { validarRutProveedor } from '../src/modules/purchases/supplierRut';

vi.mock('../src/services/api', () => ({ api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() } }));
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(api.get).mockResolvedValue({ data: [] });
  vi.mocked(api.post).mockResolvedValue({ data: { id: 7 } });
  vi.mocked(api.patch).mockResolvedValue({ data: { ok: true } });
});

test('supplier RUT accepts short and dotted identifiers and rejects invalid separators or checksum', () => {
  for (const value of ['6-K', '12.345.670-k', '12345678-5']) expect(validarRutProveedor(value)).toBe(true);
  for (const value of ['0-0', '12..345670K', '12.345.670-0']) expect(validarRutProveedor(value)).toBe(false);
});

test('supplier forms use the business resource without payment terms or company selectors', async () => {
  const fields = { rut: '12345678-5', razonSocial: 'Proveedor sintético', contactoNombre: null, email: null, telefono: null, direccion: null };
  const input = { ...fields, diasPago: 80, empresaId: 2 };
  expect(await purchasesService.getProveedores()).toEqual([]);
  expect(await purchasesService.createProveedor(input)).toEqual({ id: 7 });
  await purchasesService.updateProveedor(7, input);
  expect(api.get).toHaveBeenCalledWith('/proveedores');
  expect(api.post).toHaveBeenCalledWith('/proveedores', fields);
  expect(api.patch).toHaveBeenCalledWith('/proveedores/7', fields);
});

test('product editor writes only master data and uses the same catalogue as POS', async () => {
  const fields = { codigo: 'P01', nombre: 'Prueba', categoriaId: null, unidad: 'UN', costoPromedio: 80, precioVenta: 100, stockMinimo: 1.5, controlaVencimiento: false };
  const input = { ...fields, stock: 40, vencimiento: '2030-02-01', bodegaId: 2 };
  await inventoryService.getProducts();
  await inventoryService.getCategorias();
  await inventoryService.createProduct(input);
  await inventoryService.updateProduct(7, input);
  expect(api.get).toHaveBeenCalledWith('/productos');
  expect(api.get).toHaveBeenCalledWith('/categorias');
  expect(api.post).toHaveBeenCalledWith('/productos', fields);
  expect(api.patch).toHaveBeenCalledWith('/productos/7', fields);
});
