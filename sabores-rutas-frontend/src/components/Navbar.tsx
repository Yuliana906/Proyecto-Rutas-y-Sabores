import { Link, NavLink } from 'react-router-dom';
import type { Usuario } from '../types';

const pages = [
  ['/', 'Inicio'],
  ['/establecimientos', 'Establecimientos'],
  ['/rutas', 'Rutas'],
  ['/reservas', 'Reservas'],
];

export function Navbar({ user, logout }: { user?: Usuario; logout: () => void }) {
  const links = [...pages];
  if (user?.rol === 'PROPIETARIO') links.push(['/propietario', 'Mi negocio']);
  if (user?.rol === 'ADMIN') links.push(['/admin', 'Administración']);
  return <header className="site-header">
    <div className="topbar">
      <Link to="/" className="brand"><span>Sabores &amp; Rutas</span><small>Santuario, Risaralda</small></Link>
      <nav aria-label="Navegación principal">
        {links.map(([href, label]) => <NavLink key={href} to={href} end={href === '/'}>{label}</NavLink>)}
      </nav>
      {user ? <button className="tertiary" onClick={logout}>Cerrar sesión</button> : <Link to="/login" className="button">Iniciar sesión</Link>}
    </div>
  </header>;
}
