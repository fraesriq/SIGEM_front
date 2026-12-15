export type MedioPago = 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';
export interface Carrito {
  medioPago: MedioPago;
  lineas: { productoId: number; cantidad: number }[];
}
export interface NuevaVenta extends Carrito {
  folioExterno?: string;
  recibido?: number;
  montoCobroEsperado: number;
  totalComercialEsperado: number;
}
export interface Importes { totalComercial: number; ajusteRedondeo: number; montoCobrado: number }
export interface VentaRegistrada extends Importes {
  id: number; numero: string; total: number; medioPago: MedioPago; recibido: number | null; vuelto: number | null;
}
export interface Cotizacion {
  id: number;
  numero: string;
  cliente: string;
  vigenciaHasta: string;
  total: number;
  estado: 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | 'VENCIDA' | 'CONVERTIDA';
  rut?: string;
  lineas?: { producto: string; cantidad: number; precio: number }[];
}
export interface CuentaPorCobrar {
  id: number;
  cliente: string;
  venta: string;
  vence: string;
  saldo: number;
  vencida: boolean;
  estado: 'PENDIENTE' | 'PARCIAL' | 'COBRADA' | 'ANULADA';
  lineas?: { producto: string; cantidad: number; precio: number }[];
  rut?: string;
}
