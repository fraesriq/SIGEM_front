import { api } from '../../../services/api';
import type { Compra, NuevaCompra } from '../types/purchases.types';
import type { CuentaPorPagar, NuevaRecepcion, OrdenCompra, Proveedor, ProveedorInput, RecepcionPendiente } from '../types/purchases.types';

const supplierFields = ({ rut, razonSocial, contactoNombre, email, telefono, direccion }: ProveedorInput) =>
  ({ rut, razonSocial, contactoNombre, email, telefono, direccion });

export const purchasesService = {
  getCompras: async () => (await api.get<Compra[]>('/compras')).data,
  confirmarCompra: async (body: NuevaCompra) => (await api.post<Pick<Compra, 'id' | 'numero' | 'total'>>('/compras', body)).data,
  getProveedores: async () => (await api.get<Proveedor[]>('/proveedores')).data,
  createProveedor: async (value: ProveedorInput) => (await api.post<{ id: number }>('/proveedores', supplierFields(value))).data,
  updateProveedor: async (id: number, value: ProveedorInput) =>
    (await api.patch<{ ok: boolean }>(`/proveedores/${id}`, supplierFields(value))).data,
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
