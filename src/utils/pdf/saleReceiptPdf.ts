import { createPdf } from './pdfBase';

export interface SaleReceiptLine { producto: string; cantidad: number; precio: number }
export interface SaleReceipt { numero: string; cliente: string; rut?: string; lineas: SaleReceiptLine[] }

export function downloadSaleReceipt(sale: SaleReceipt) {
  const total = sale.lineas.reduce((sum, line) => sum + line.cantidad * line.precio, 0);
  createPdf(`COMPROBANTE INTERNO ${sale.numero}${sale.rut ? ` | RUT ${sale.rut}` : ''} | ${sale.cliente}`, ['Producto', 'Cantidad', 'Precio unitario', 'Subtotal'], sale.lineas.map((l) => [l.producto, String(l.cantidad), `$${l.precio.toLocaleString('es-CL')}`, `$${(l.cantidad * l.precio).toLocaleString('es-CL')}`]), `Comprobante-${sale.numero}.pdf`, total, 'Comprobante interno no valido como boleta ni factura SII.');
}
