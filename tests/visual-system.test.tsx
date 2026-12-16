import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import DataTable from '../src/components/ui/DataTable';

it('keeps a long searchable register compact and reports the visible range', () => {
  const html = renderToStaticMarkup(<DataTable searchable rowKey={row => row}
    data={Array.from({ length: 22 }, (_, index) => `Artículo ${index + 1}`)}
    columns={[{ header: 'Producto', cell: row => row }]} />);
  expect(html).toContain('Artículo 15');
  expect(html).not.toContain('Artículo 16');
  expect(html).toContain('1–15 de 22');
  expect(html).toContain('Página siguiente');
});
