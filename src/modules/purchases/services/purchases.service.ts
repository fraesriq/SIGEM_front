import { api } from '../../../services/api';
import type { CuentaPorPagar, NuevaRecepcion, OrdenCompra, RecepcionPendiente } from '../types/purchases.types';

export const purchasesService = {
  getOrdenes: async () => (await api.get<OrdenCompra[]>('/ordenes-compra')).data,
  // GET /ordenes-compra/pendiente-recepcion -> la OC a recibir con sus líneas
  getRecepcionPendiente: async () => (await api.get<RecepcionPendiente>('/ordenes-compra/pendiente-recepcion')).data,
  // POST /recepciones -> suma stock, crea kardex y actualiza lo recibido de la OC
  confirmarRecepcion: async (body: NuevaRecepcion) => (await api.post<{ ok: boolean }>('/recepciones', body)).data,
  getPorPagar: async () => (await api.get<CuentaPorPagar[]>('/cuentas-por-pagar')).data,
  // POST /cuentas-por-pagar/:id/pagos { monto, medioPago }
  registrarPago: async (id: number, body: { monto: number; medioPago: string }) =>
    (await api.post<{ ok: boolean }>(`/cuentas-por-pagar/${id}/pagos`, body)).data,
};
