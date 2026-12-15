export type CondicionPago = 'PAGADA' | 'PENDIENTE';
export interface LineaCompra { productoId: number; cantidad: number; costoUnitario: number; lote?: { codigo: string; vencimiento: string } }
export interface NuevaCompra { confirmacionId: string; proveedorId: number; condicionPago: CondicionPago; lineas: LineaCompra[] }
export interface Compra {
  id: number; numero: number | string; fecha: string; proveedor: string; condicionPago: CondicionPago;
  totalNeto: number; totalIva: number; total: number;
  lineas: (LineaCompra & { producto: string })[];
}

export interface ProveedorInput {
  rut: string;
  razonSocial: string;
  contactoNombre: string | null;
  email: string | null;
  telefono: string | null;
  direccion: string | null;
}
export interface Proveedor extends ProveedorInput { id: number }

export interface OrdenCompra {
  id: number;
  numero: string;
  proveedor: string;
  fecha: string;
  estado: 'BORRADOR' | 'EMITIDA' | 'RECIBIDA_PARCIAL' | 'RECIBIDA' | 'ANULADA';
  total: number;
  rut?: string;
  lineas?: { producto: string; cantidad: number; precio: number }[];
}
export interface LineaRecepcion {
  productoId: number;
  producto: string;
  pedido: number;
  recibido: number; // lo ya recibido; por recibir = pedido - recibido
}
export interface RecepcionPendiente { ordenCompraId: number; numero: string; proveedor: string; lineas: LineaRecepcion[] }
export interface NuevaRecepcion { ordenCompraId: number; lineas: { productoId: number; cantidad: number }[] }
export interface CuentaPorPagar {
  id: number;
  proveedorId: number;
  ordenCompraId: number|null;
  fechaPago: string|null;
  responsable: string|null;
  pagadaEnOrigen: boolean;
  sinImporte?: boolean;
  cierreSinImporte?: {fecha:string;responsable:string|null};
  proveedor: string;
  documento: string;
  vence: string;
  saldo: number;
  estado: 'PENDIENTE' | 'PARCIAL' | 'PAGADA' | 'ANULADA';
}
