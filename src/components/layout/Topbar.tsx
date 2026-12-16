import { Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../../modules/auth/hooks/useAuth';
import { useAlerts } from '../../modules/alerts/hooks/useAlerts';

export default function Topbar({ onMenu, compact, onCollapse }: { onMenu: () => void; compact: boolean; onCollapse: () => void }) {
  const { shell, logout, can } = useAuth();
  const { data: alerts } = useAlerts();
  const pendientes = alerts?.filter((a) => !a.leida).length ?? 0;
  return (
    <header className="app-topbar">
      <button type="button" className="topbar-icon d-none d-lg-grid" onClick={onCollapse}
        aria-expanded={!compact} aria-controls="menu-escritorio" title={compact ? 'Ampliar menú' : 'Contraer menú'}
        aria-label={compact ? 'Ampliar menú' : 'Contraer menú'}><i className="bi bi-layout-sidebar" aria-hidden="true" /></button>
      <Button variant="outline-secondary" size="sm" className="d-lg-none" onClick={onMenu} aria-label="Abrir menú">
        <i className="bi bi-list" />
      </Button>
      <div className="company-name"><small>Espacio de trabajo</small><strong>{shell.company || 'SIGEM-Pyme'}</strong></div>
      <div className="ms-auto d-flex align-items-center gap-2">
        {shell.links.some(link => link.to === '/alertas') && <Link to="/alertas" className="topbar-icon position-relative" title="Alertas" aria-label={can('inventario:ver') ? `Alertas vigentes: ${pendientes}` : 'Alertas'}>
          <i className="bi bi-bell" />
          {can('inventario:ver') && pendientes > 0 && <Badge bg="danger" pill className="ms-1">{pendientes}</Badge>}
        </Link>}
        <div className="profile-chip">
          <span className="profile-avatar" aria-hidden="true">{shell.name?.trim().slice(0,1).toUpperCase() || '·'}</span>
          <span className="profile-copy"><strong>{shell.name}</strong><small>{shell.role}</small></span>
        </div>
        <Button variant="light" size="sm" onClick={logout} title="Cerrar sesión" aria-label="Salir"><i className="bi bi-box-arrow-right" aria-hidden="true" /><span className="d-none d-xl-inline ms-1">Salir</span></Button>
      </div>
    </header>
  );
}
