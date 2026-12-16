import { useState } from 'react';
import { Offcanvas } from 'react-bootstrap';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../modules/auth/hooks/useAuth';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

function Brand() {
  return <div className="sidebar-brand">
    <span className="brand-mark" aria-hidden="true"><i className="bi bi-shop-window" /></span>
    <span className="brand-name">SIGEM<span>Pyme</span></span>
  </div>;
}

export default function MainLayout() {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const { user, pending, failed } = useAuth();
  const location = useLocation();
  if (!user && !pending && !failed) return <Navigate to="/login" state={{ from: location }} replace />;
  return (
    <div className={`app-shell${compact ? ' rail-compact' : ''}`}>
      <a className="visually-hidden-focusable skip-link" href="#contenido">Saltar al contenido</a>
      <aside id="menu-escritorio" className="sidebar desktop-rail d-none d-lg-block">
        <Brand />
        <Sidebar />
      </aside>
      <Offcanvas show={open} onHide={() => setOpen(false)} className="sidebar" aria-labelledby="menu-movil-titulo">
        <Offcanvas.Header closeButton closeVariant="white">
          <Offcanvas.Title as="div" id="menu-movil-titulo"><Brand /></Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="p-0"><Sidebar onNavigate={() => setOpen(false)} /></Offcanvas.Body>
      </Offcanvas>
      <div className="app-main">
        <Topbar onMenu={() => setOpen(true)} compact={compact} onCollapse={() => setCompact(c => !c)} />
        <main id="contenido" tabIndex={-1} className="workspace"><Outlet /></main>
      </div>
    </div>
  );
}
