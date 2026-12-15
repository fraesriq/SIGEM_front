export interface DocumentoTributario {
  id: number;
  tipo: string; // ej: "33 Factura electrónica"
  folio: number | string;
  contraparte: string;
  fecha: string;
  total: number;
  estado: 'IMPORTADO' | 'VINCULADO' | 'ANULADO';
}
export interface ErrorImportacion { linea: number | null; codigo: string; mensaje: string }
export interface ResultadoImportacion {
  archivo: string; total: number; ok: number; error: number; errores: ErrorImportacion[];
  estado: 'IMPORTADO' | 'DUPLICADO' | 'RECHAZADO' | 'PARCIAL';
  repetidos?: number; noComparables?: number;
}
export interface DetalleDocumento {
  id: number; tipo: number; folio: string; origen: 'COMPRA' | 'VENTA'; rutEmisor: string; rutReceptor: string;
  fecha: string; neto: string; exento: string; iva: string; total: string;
  detalles: { linea: number; descripcion: string; cantidad: string; precio: string; monto: string }[];
}
export interface RcvRegistro {
  id: number;
  libro: 'COMPRA' | 'VENTA';
  tipo: number;
  folio: number;
  contraparte: string;
  monto: number;
  estado: 'PENDIENTE' | 'CONCILIADO' | 'DIFERENCIA_MONTO' | 'SIN_DOCUMENTO';
  detalle?: string; // ej: "Sistema $186.000 vs RCV $186.300"
}
export interface Conciliacion {
  periodo: string; // AAAA-MM
  resumen: { conciliados: number; diferencia: number; sinDocumento: number; pendientes: number };
  registros: RcvRegistro[];
}
export interface ComparacionRcv {
  periodo: string;
  resumen: { coincidentes: number; diferencias: number; sinXml: number; sinRcv: number; noComparables: number };
  registros: { libro: 'COMPRA'|'VENTA'; tipo: number; folio:string; rutContraparte:string;
    estado:'COINCIDE'|'DIFERENCIA_MONTO'|'SIN_XML'|'SIN_RCV'|'NO_COMPARABLE'; montoRcv:string|null; montoXml:string|null }[];
}
