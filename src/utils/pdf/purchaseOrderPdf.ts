import { createPdf } from './pdfBase';
import type { OrdenCompra } from '../../modules/purchases/types/purchases.types';

export function downloadPurchaseOrderPdf(order: OrdenCompra) {
  createPdf(`Orden de compra ${order.numero} | ${order.proveedor}${order.rut ? ` | RUT ${order.rut}` : ''}`, ['Producto', 'Cantidad', 'Precio unitario', 'Subtotal'], (order.lineas ?? []).map((l) => [l.producto, String(l.cantidad), `$${l.precio.toLocaleString('es-CL')}`, `$${(l.cantidad * l.precio).toLocaleString('es-CL')}`]), `${order.numero}.pdf`, order.total, 'Orden interna de compra. No es documento tributario.');
}
