import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../../../services/api';
import { HOME_BY_ROLE } from '../../../router/navItems';
import { useAuth } from '../hooks/useAuth';
import LoginForm, { type LoginValues } from '../components/LoginForm';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'SIGEM-Pyme';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);

  if (user) return <Navigate to={HOME_BY_ROLE[user.rol]} replace />;

  const onSubmit = async (v: LoginValues) => {
    setError(null);
    try {
      const u = await login(v);
      const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
      navigate(from ?? HOME_BY_ROLE[u.rol], { replace: true });
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <div className="access-screen">
      <aside className="access-masthead">
        <div className="access-brand"><span className="brand-mark"><i className="bi bi-shop-window" aria-hidden="true" /></span>{APP_NAME}</div>
        <div className="access-intro">
          <span className="access-kicker">Gestión comercial</span>
          <h2>Tu negocio,<br />en un solo lugar.</h2>
          <p>Ventas, inventario y documentos de tu minimarket en el mismo espacio de trabajo.</p>
        </div>
        <div className="access-pattern" aria-hidden="true"><i /><i /><i /><i /></div>
      </aside>
      <main className="access-card">
          <span className="access-emblem" aria-hidden="true"><i className="bi bi-person-lock" /></span>
          <h1>Iniciar sesión</h1>
          <p className="text-muted mb-4">Ingresa con tu cuenta de SIGEM-Pyme.</p>
          <LoginForm onSubmit={onSubmit} error={error} />
      </main>
      <footer className="access-footer">SIGEM-Pyme · Administración comercial</footer>
    </div>
  );
}
