import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { describe, expect, it, vi } from 'vitest';
import DashboardPage from '../src/modules/dashboard/pages/DashboardPage';

const state = vi.hoisted(() => ({ permissions: [] as string[], data: {} as Record<string, unknown> }));
vi.mock('../src/modules/auth/hooks/useAuth', () => ({
  useAuth: () => ({ user: { nombre: 'Andrea', rolNombre: 'Administración' }, can: (p: string) => state.permissions.includes(p) }),
}));
vi.mock('../src/modules/dashboard/hooks/useDashboard', () => ({ useDashboard: () => ({ data: state.data }) }));
vi.mock('../src/modules/alerts/hooks/useAlerts', () => ({ useAlerts: () => ({ data: [{ id: 1, mensaje: 'Revisar lote', tipo: 'stock', leida: false }] }) }));

function panel(permissions: string[], data: Record<string, unknown>) {
  Object.assign(state, { permissions, data });
  return renderToStaticMarkup(<StaticRouter location="/"><DashboardPage /></StaticRouter>);
}
const data = { ventasPeriodo: 5600, comprasPeriodo: 3200, margenPeriodo: 1400, porPagar: 800,
  ventasHoy: 0, margenPctPeriodo: 25, ventasSemana: [], bajoMinimo: 2, sobrestock: 1,
  lotesProximos: 3, lotesVencidos: 0, rcvTotal: 4, rcvConciliados: 2 };

describe('panel ejecutivo', () => {
  it('presenta los cuatro importes y distingue la serie vacía de los totales informados', () => {
    const html = panel(['compras:ver', 'ventas:ver'], data);
    for (const amount of ['$5.600', '$3.200', '$1.400', '$800']) expect(html).toContain(amount);
    expect(html).toContain('Sin ventas informadas para estos días.');
    expect(html).toContain('Hola, Andrea');
    expect(html).not.toContain('Revisar lote');
  });
  it('no confunde un importe ausente con cero ni depende de otro indicador para presentarlo', () => {
    const html = panel(['ventas:ver'], { ventasPeriodo: 0 });
    expect(html).toContain('Ventas del período');
    expect(html).toContain('$0');
    expect(html).not.toContain('NaN');
    expect(html).not.toContain('Margen del período');
  });
  it('conserva únicamente los resúmenes autorizados aunque la respuesta incluya todos', () => {
    const html = panel(['inventario:ver'], data);
    for (const text of ['Bajo stock mínimo', 'Lotes próximos a vencer', 'Lotes vencidos', 'Revisar lote']) expect(html).toContain(text);
    for (const text of ['Ventas del período', 'Por pagar', 'Compras del período', 'Margen del período', 'Ventas de los últimos 7 días', 'RCV conciliado']) expect(html).not.toContain(text);
  });
  it('conserva los importes diarios, el porcentaje informado y el período sin exponer compras', () => {
    const html = panel(['ventas:ver'], { ...data, ventasSemana: [{ dia: 'Lunes', total: 1900 }] });
    for (const text of ['Lunes', '$1.900', '25% sobre ventas netas', 'Período comercial', 'Actualizar panel', '<h1>Panel</h1>']) expect(html).toContain(text);
    for (const text of ['Compras del período', 'Por pagar', 'Alertas recientes', 'RCV conciliado']) expect(html).not.toContain(text);
  });
  it('limita la conciliación a documentos y no muestra gráficos comerciales a ese rol', () => {
    const html = panel(['documentos:ver'], data);
    expect(html).toContain('RCV conciliado');
    expect(html).toContain('2 de 4');
    for (const text of ['Ventas del período', 'Por pagar', 'Alertas recientes', 'Ventas de los últimos 7 días']) expect(html).not.toContain(text);
  });
});
