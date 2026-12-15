import { api } from '../../../services/api';
import type { Carrito, Cotizacion, CuentaPorCobrar, Importes, NuevaVenta, VentaRegistrada } from '../types/sales.types';

export const salesService = {
  calcular: async (body: Carrito) => (await api.post<Importes>('/ventas/calculo', body)).data,
  createSale: async (body: NuevaVenta) => (await api.post<VentaRegistrada>('/ventas', body)).data,
  getCotizaciones: async () => (await api.get<Cotizacion[]>('/cotizaciones')).data,
  getPorCobrar: async () => (await api.get<CuentaPorCobrar[]>('/cuentas-por-cobrar')).data,
};
