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
      <Link to="/" className="brand">
        {variant === 'home' && <svg viewBox="0 0 100 40" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 24l10-7 7 2L51 3l15 15 7-5 18 17M66 18l-6 3" stroke="currentColor" strokeWidth="3" />
          <path d="M2 37Q21 20 49 31T98 29" stroke="#b59448" strokeWidth="2.5" />
        </svg>}
        <span>Sabores &amp; Rutas</span><small>Santuario, Risaralda</small></Link>
      {variant === 'login' ? <Link to="/" className="login-back"><ArrowLeft aria-hidden="true" size={17} /> Volver al inicio</Link> : <>
      <nav aria-label="Navegación principal">
        {links.map(([href, label]) => <NavLink key={href} to={href} end={href === '/'}>{label}</NavLink>)}
      </nav>
      {user ? <button className="tertiary" onClick={logout}>Cerrar sesión</button> : <Link to="/login" className="button">Iniciar sesión</Link>}
      </>}
    </div>
  </header>;
}
