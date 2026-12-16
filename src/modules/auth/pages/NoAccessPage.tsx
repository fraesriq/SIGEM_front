import { Link } from 'react-router-dom';

export default function NoAccessPage() {
  return (
    <div className="card align-items-center text-center p-4">
      <i className="bi bi-shield-lock fs-2 text-primary mb-2" aria-hidden="true" />
      <h1 className="h4">No tienes acceso a esta sección</h1>
      <p className="text-muted">Tu rol no tiene los permisos necesarios. Si crees que es un error, contacta al administrador.</p>
      <Link to="/" className="btn btn-primary">Volver al inicio</Link>
    </div>
  );
}
