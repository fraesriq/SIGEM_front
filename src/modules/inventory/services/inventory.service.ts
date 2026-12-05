import { api } from '../../../services/api';
import type { ConteoLinea, MovimientoKardex, Producto } from '../types/inventory.types';

export const inventoryService = {
  // GET /productos
  getProducts: async () => (await api.get<Producto[]>('/productos')).data,
  // GET /inventario/kardex
  getKardex: async () => (await api.get<MovimientoKardex[]>('/inventario/kardex')).data,
  // GET /conteos/actual
  getConteo: async () => (await api.get<ConteoLinea[]>('/conteos/actual')).data,
  // POST /conteos/ajustar { lineas, motivo } -> genera AJUSTE_POSITIVO / AJUSTE_NEGATIVO en el kardex
  ajustarConteo: async (body: { lineas: ConteoLinea[]; motivo: string }) => (await api.post<{ ok: boolean }>('/conteos/ajustar', body)).data,
};
