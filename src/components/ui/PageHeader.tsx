import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export default function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="page-heading">
      <div>
        <nav className="page-trail" aria-label="Ruta de navegación"><Link to="/">SIGEM-Pyme</Link><i className="bi bi-chevron-right" aria-hidden="true" /><span aria-current="page">{title}</span></nav>
        <h1>{title}</h1>
        {subtitle && <small className="text-muted">{subtitle}</small>}
      </div>
      {actions}
    </div>
  );
}
