import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthContext } from '../src/context/AuthContext';
import { navItems } from '../src/router/navItems';
import AppRouter from '../src/router/AppRouter';
import type { AuthUser } from '../src/modules/auth/types/auth.types';

const reader: AuthUser = { id: 1, nombre: 'Ana', email: 'ana@example.invalid',
  empresa: 'Demo', rol: 'VENTAS', rolNombre: 'Ventas', permisos: [] };

describe('protected navigation', () => {
  it.each(['/inventario', '/'])('keeps the shell but withholds the module at %s', path => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <StaticRouter location={path}>
          <AuthContext.Provider value={{
            shell: { name: 'Ana', company: 'Demo', role: 'Admin', links: navItems },
            user: null, pending: true, failed: false, revision: 0, retry() {},
            can: () => false, logout() {}, login: () => Promise.reject(),
          }}>
            <AppRouter />
          </AuthContext.Provider>
        </StaticRouter>
      </QueryClientProvider>,
    );
    expect(html).toContain('Menú principal');
    expect(html).toMatch(/<header\b[^>]*>[\s\S]*?Demo[\s\S]*?<\/header>/);
    expect(html).toMatch(/<main\b[^>]*>[\s\S]*?role="status"[\s\S]*?<\/main>/);
    expect(html).not.toMatch(/Productos, kardex|Resumen para el rol|Verificando acceso/i);
    expect(html).toContain('aria-current="page"');
  });

  it.each(navItems.filter(item => item.permiso))('$to: a visible link does not grant access', ({ to }) => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <StaticRouter location={to}>
          <AuthContext.Provider value={{
            shell: { links: navItems }, user: reader, pending: false, failed: false,
            revision: 0, retry() {}, can: () => false, logout() {}, login: () => Promise.reject(),
          }}>
            <AppRouter />
          </AuthContext.Provider>
        </StaticRouter>
      </QueryClientProvider>,
    );
    expect(html).toContain('aria-current="page"');
    expect(html).toMatch(/<main\b[^>]*>\s*<\/main>/);
  });
});
