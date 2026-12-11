import type { Usuario } from '../types';

const pages = [
  ['/', 'Inicio'],
  ['/establecimientos', 'Establecimientos'],
  ['/rutas', 'Rutas'],
  ['/reservas', 'Reservas'],
];

export function Navbar({ path, user, logout }: { path: string; user?: Usuario; logout: () => void }) {
  const links = [...pages];
  if (user?.rol === 'PROPIETARIO') links.push(['/propietario', 'Mi negocio']);
  if (user?.rol === 'ADMIN') links.push(['/admin', 'Administración']);
  return <header className="site-header">
    <div className="topbar">
      <a href="/" className="brand"><span>Sabores &amp; Rutas</span><small>Santuario, Risaralda</small></a>
      <nav aria-label="Navegación principal">
        {links.map(([href, label]) => <a key={href} href={href} aria-current={path === href || (href !== '/' && path.startsWith(href + '/')) ? 'page' : undefined}>{label}</a>)}
      </nav>
      {user ? <button className="secondary" onClick={logout}>Cerrar sesión</button> : <a href="/login" className="button">Iniciar sesión</a>}
    </div>
  </header>;
}
