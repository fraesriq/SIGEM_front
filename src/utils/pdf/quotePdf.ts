import { createPdf } from './pdfBase';
import type { Cotizacion } from '../../modules/sales/types/sales.types';

export function downloadQuotePdf(quote: Cotizacion) {
  createPdf(`Cotizacion ${quote.numero} | ${quote.cliente}${quote.rut ? ` | RUT ${quote.rut}` : ''}`, ['Producto', 'Cantidad', 'Precio unitario', 'Subtotal'], (quote.lineas ?? []).map((l) => [l.producto, String(l.cantidad), `$${l.precio.toLocaleString('es-CL')}`, `$${(l.cantidad * l.precio).toLocaleString('es-CL')}`]), `${quote.numero}.pdf`, quote.total, 'Cotizacion referencial. No es documento tributario.');
}
