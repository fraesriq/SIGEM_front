import { productos, dashboard, documentos, ordenes } from './db';
import { createPdf } from '../../utils/pdf/pdfBase';

export function downloadMockReport(id: string) {
  if (id === 'stock-valorizado') {
    const rows = productos.map((p) => ({ Producto: p.nombre, Stock: p.stock, 'Costo unitario': p.costoPromedio, Total: p.stock * p.costoPromedio }));
    createPdf('Reporte de stock valorizado', ['Producto', 'Stock', 'Costo unitario', 'Total CLP'], rows.map((r) => [r.Producto, String(r.Stock), `$${r['Costo unitario'].toLocaleString('es-CL')}`, `$${r.Total.toLocaleString('es-CL')}`]), 'stock-valorizado.pdf', rows.reduce((s, r) => s + r.Total, 0));
    return;
  }
  if (id === 'margen-producto') {
    const rows = productos.map((p) => ({ p, margen: p.precioVenta - p.costoPromedio }));
    createPdf('Margen por producto', ['Producto', 'Costo CLP', 'Precio CLP', 'Margen CLP'], rows.map(({ p, margen }) => [p.nombre, `$${p.costoPromedio.toLocaleString('es-CL')}`, `$${p.precioVenta.toLocaleString('es-CL')}`, `$${margen.toLocaleString('es-CL')}`]), 'margen-producto.pdf', rows.reduce((s, r) => s + r.margen, 0));
    return;
  }
  if (id === 'ventas-periodo') {
    createPdf('Ventas por periodo', ['Dia', 'Ventas CLP'], dashboard.ventasSemana.map((v) => [v.dia, `$${v.total.toLocaleString('es-CL')}`]), 'ventas-periodo.pdf', dashboard.ventasSemana.reduce((s, v) => s + v.total, 0));
    return;
  }
  if (id === 'compras-proveedor') {
    createPdf('Compras por proveedor', ['Orden', 'Proveedor', 'Fecha', 'Total CLP'], ordenes.map((o) => [o.numero, o.proveedor, o.fecha, `$${o.total.toLocaleString('es-CL')}`]), 'compras-proveedor.pdf', ordenes.reduce((s, o) => s + o.total, 0));
    return;
  }
  if (id === 'libro-contador') {
    createPdf('Libro para el contador', ['Tipo', 'Folio', 'Contraparte', 'Fecha', 'Total CLP'], documentos.map((d) => [d.tipo, String(d.folio), d.contraparte, d.fecha, `$${d.total.toLocaleString('es-CL')}`]), 'libro-contador.pdf', documentos.reduce((s, d) => s + d.total, 0));
    return;
  }
  const porVencer = productos.filter((p) => p.vencimiento);
  createPdf('Productos por vencer', ['Producto', 'Vencimiento', 'Stock'], porVencer.map((p) => [p.nombre, p.vencimiento ?? '', String(p.stock)]), 'por-vencer.pdf');
}
