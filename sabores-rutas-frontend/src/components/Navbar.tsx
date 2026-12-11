import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import type { Usuario } from '../types';

const pages = [
  ['/', 'Inicio'],
  ['/establecimientos', 'Establecimientos'],
  ['/rutas', 'Rutas'],
  ['/reservas', 'Reservas'],
];

export function Navbar({ user, logout, variant }: { user?: Usuario; logout: () => void; variant?: 'home' | 'login' }) {
  const links = [...pages];
  if (user?.rol === 'PROPIETARIO') links.push(['/propietario', 'Mi negocio']);
  if (user?.rol === 'ADMIN') links.push(['/admin', 'Administración']);
  return <header className={variant ? `site-header site-header--${variant}` : 'site-header'}>
    <div className="topbar">
      <Link to="/" className="brand"><span>Sabores &amp; Rutas</span><small>Santuario, Risaralda</small></Link>
      {variant === 'login' ? <Link to="/" className="login-back"><ArrowLeft aria-hidden="true" size={17} /> Volver al inicio</Link> : <>
      <nav aria-label="Navegación principal">
        {links.map(([href, label]) => <NavLink key={href} to={href} end={href === '/'}>{label}</NavLink>)}
      </nav>
      {user ? <button className="tertiary" onClick={logout}>Cerrar sesión</button> : <Link to="/login" className="button">Iniciar sesión</Link>}
      </>}
    </div>
  </header>;
}
