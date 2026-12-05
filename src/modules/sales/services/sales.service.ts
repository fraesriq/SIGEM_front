import { api } from '../../../services/api';
import type { Cliente, Cotizacion, CuentaPorCobrar, NuevaVenta } from '../types/sales.types';

export const salesService = {
  getClientes: async () => (await api.get<Cliente[]>('/clientes')).data,
  // POST /ventas -> el backend descuenta stock y crea movimientos de kardex en una transacción
  createSale: async (body: NuevaVenta) => (await api.post<{ id: number }>('/ventas', body)).data,
  getCotizaciones: async () => (await api.get<Cotizacion[]>('/cotizaciones')).data,
  // POST /cotizaciones/:id/convertir
  convertirCotizacion: async (id: number) => (await api.post<{ ventaId: number }>(`/cotizaciones/${id}/convertir`)).data,
  getPorCobrar: async () => (await api.get<CuentaPorCobrar[]>('/cuentas-por-cobrar')).data,
  // POST /cuentas-por-cobrar/:id/cobros { monto, medioPago }
  registrarCobro: async (id: number, body: { monto: number; medioPago: string }) =>
    (await api.post<{ ok: boolean }>(`/cuentas-por-cobrar/${id}/cobros`, body)).data,
};
