import { api } from '../../../services/api';
import type { Ajuste } from '../types/inventory.types';
import type { Categoria, ConteoLinea, MovimientoKardex, Producto, ProductoInput } from '../types/inventory.types';

const productFields = ({ codigo, nombre, categoriaId, unidad, costoPromedio, precioVenta, stockMinimo, controlaVencimiento }: ProductoInput) =>
  ({ codigo, nombre, categoriaId, unidad, costoPromedio, precioVenta, stockMinimo, controlaVencimiento });

export const inventoryService = {
  // GET /productos
  getProducts: async () => (await api.get<Producto[]>('/productos')).data,
  getCategorias: async () => (await api.get<Categoria[]>('/categorias')).data,
  createProduct: async (value: ProductoInput) => (await api.post<{ id: number }>('/productos', productFields(value))).data,
  updateProduct: async (id: number, value: ProductoInput) => (await api.patch<{ ok: boolean }>(`/productos/${id}`, productFields(value))).data,
  // GET /inventario/kardex
  getKardex: async () => (await api.get<MovimientoKardex[]>('/inventario/kardex')).data,
  getConteo: async () => (await api.get<ConteoLinea[]>('/conteos/disponibles')).data,
  ajustarConteo: async (body: Ajuste) => (await api.post<{ id: number; diferencia: number; saldo: number }>('/conteos/ajustar', body)).data,
};
