import { NavLink } from 'react-router-dom';
import { useAuth } from '../../modules/auth/hooks/useAuth';

const groups = [
  { title: 'Resumen', paths: ['/'] },
  { title: 'Operación', paths: ['/ventas', '/inventario', '/compras'] },
  { title: 'Control', paths: ['/documentos', '/reportes', '/alertas'] },
  { title: 'Sistema', paths: ['/admin'] },
];

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { shell } = useAuth();
  return (
    <nav className="sidebar-menu" aria-label="Menú principal">
      {groups.map(group => {
        const items = shell.links.filter(item => group.paths.includes(item.to));
        return items.length > 0 && <div key={group.title} className="sidebar-group">
          <div className="group-label">{group.title}</div>
          {items.map(i => <NavLink key={i.to} to={i.to} end={i.to === '/'} onClick={onNavigate}
            title={i.label} aria-label={i.label}
            className={({ isActive }) => `nav-link sidebar-link ${isActive ? 'active' : ''}`}>
            <i className={`bi ${i.icon}`} aria-hidden="true" /><span>{i.label}</span>
          </NavLink>)}
        </div>;
      })}
    </nav>
  );
}
