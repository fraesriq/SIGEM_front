import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../modules/auth/hooks/useAuth';
import type { Permiso } from '../modules/auth/types/auth.types';

export default function ProtectedRoute({ permiso }: { permiso?: Permiso }) {
  const { user, can, pending, failed, revision, retry, logout } = useAuth();
  const location = useLocation();
  if (pending) return <div className="module-loading" role="status">
    <span className="visually-hidden">Cargando módulo…</span>
    <div aria-hidden="true" className="placeholder col-4 d-block mb-3" />
    <div aria-hidden="true" className="placeholder col-8 d-block" />
  </div>;
  if (failed) return <section className="p-3"><p role="alert">No se pudo verificar el acceso.</p>
    <button className="btn btn-primary me-2" onClick={retry}>Reintentar</button>
    <button className="btn btn-outline-secondary" onClick={logout}>Salir</button></section>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (permiso && !can(permiso)) return <Navigate to="/sin-acceso" replace />;
  return <Outlet key={revision} />;
}
