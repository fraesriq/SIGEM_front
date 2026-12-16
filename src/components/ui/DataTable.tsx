import { useMemo, useState, type ReactNode } from 'react';
import { Form, Table } from 'react-bootstrap';
import { useDebounce } from '../../hooks/useDebounce';
import EmptyState from './EmptyState';

export interface Column<T> { header: string; cell: (row: T) => ReactNode; className?: string }

interface Props<T> {
  columns: Column<T>[];
  data?: T[];
  loading?: boolean;
  rowKey: (row: T) => string | number;
  searchable?: boolean;
  empty?: string;
}

/** Tabla reutilizable. Para listas grandes, el backend debería paginar (RNF-02). */
export default function DataTable<T>({ columns, data = [], loading, rowKey, searchable, empty = 'Sin registros' }: Props<T>) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const dq = useDebounce(q, 250).toLowerCase();
  const rows = useMemo(() => (dq ? data.filter((r) => JSON.stringify(r).toLowerCase().includes(dq)) : data), [data, dq]);

  const pages = searchable ? Math.max(1, Math.ceil(rows.length / 15)) : 1;
  const current = Math.min(page, pages);
  const start = (current - 1) * 15;
  const visible = searchable ? rows.slice(start, start + 15) : rows;
  if (loading) return <div role="status" className="register-loading"><span className="visually-hidden">Cargando registros…</span></div>;
  return (
    <div className="data-register">
      {searchable && (
        <div className="register-tools"><label className="register-search"><i className="bi bi-search" aria-hidden="true" />
          <Form.Control type="search" placeholder="Buscar en los registros…" aria-label="Buscar" value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }} /></label></div>
      )}
      <div className="table-responsive">
        <Table hover className="align-middle mb-0 bg-white">
          <thead>
            <tr>{columns.map((c) => <th key={c.header} className="text-nowrap">{c.header}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={rowKey(r)}>{columns.map((c) => <td key={c.header} className={c.className}>{c.cell(r)}</td>)}</tr>
            ))}
            {!rows.length && <tr><td colSpan={columns.length}><EmptyState title={dq ? 'Sin coincidencias' : empty}
              description={dq ? 'Prueba con otro término de búsqueda.' : 'Los registros aparecerán aquí cuando estén disponibles.'}
              icon={dq ? 'bi-search' : 'bi-inbox'} /></td></tr>}
          </tbody>
        </Table>
      </div>
      {pages > 1 && <div className="register-pager"><span aria-live="polite">{start + 1}–{start + visible.length} de {rows.length}</span>
        <div className="btn-group"><button type="button" className="btn btn-outline-secondary btn-sm" aria-label="Página anterior" disabled={current === 1} onClick={() => setPage(current - 1)}>Anterior</button>
        <button type="button" className="btn btn-outline-secondary btn-sm" aria-label="Página siguiente" disabled={current === pages} onClick={() => setPage(current + 1)}>Siguiente</button></div></div>}
    </div>
  );
}
