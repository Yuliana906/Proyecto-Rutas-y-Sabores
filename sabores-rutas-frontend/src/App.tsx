import { useData } from './services/useData';
import { useState } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import HeroCarousel from './components/HeroCarousel';
import ReservasPanel from './components/ReservasPanel';
import Session from './components/Session';
import Management from './components/Management';
import { Places, PlaceDetail } from './components/Places';
import { Routes, RouteDetail } from './components/Routes';
import { DataState } from './components/DataState';
import { Navbar } from './components/Navbar';
import type { Usuario } from './types';

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const session = useData<Usuario>(token ? '/auth/me' : null);
  const path = location.pathname.replace(/\/$/, '') || '/';
  const user = session.data;
  const place = path.match(/^\/(establecimientos|menu)\/(\d+)$/);
  const route = path.match(/^\/r\/([\w-]+)$/);
  const privatePage = ['/reservas', '/propietario', '/admin'].includes(path);
  const logout = () => { localStorage.removeItem('token'); setToken(null); };

  let content = <p className="status">No encontramos esta página. <a href="/">Volver al inicio</a></p>;
  if (place) content = <PlaceDetail id={place[2]} menuOnly={place[1] === 'menu'} user={user} />;
  else if (route) content = <RouteDetail token={route[1]} />;
  else if (path === '/') content = <>
    <HeroCarousel />
    <Places featured />
    <div className="home-links">
      <a href="/rutas" style={{ backgroundImage: 'linear-gradient(0deg,#20130ee8,#20130e20),url(/img/paisaje-tatama-desde-pueblo-rico.jpg)' }}><h2>Rutas turísticas</h2><span>Explora las paradas del recorrido →</span></a>
      <a href="/reservas" style={{ backgroundImage: 'linear-gradient(0deg,#20130ee8,#20130e20),url(/img/plato-bandeja-paisa-tradicional.jpg)' }}><h2>Reserva tu visita</h2><span>Elige un lugar y una fecha →</span></a>
    </div>
    <section id="analitica"><Dashboard /></section>
  </>;
  else if (path === '/establecimientos') content = <Places />;
  else if (path === '/rutas') content = <Routes user={user} />;
  else if (path === '/reservas') content = <ReservasPanel user={user} />;
  else if (path === '/login' || path === '/registro') content = <Session registro={path === '/registro'} />;
  else if (path === '/propietario' || path === '/admin') content = <Management user={user} admin={path === '/admin'} />;

  return <>
    <a className="skip" href="#contenido">Saltar al contenido</a>
    <Navbar path={path} user={user} logout={logout} />
    <main className="shell" id="contenido">
      {token && (session.loading || session.error) && <DataState query={session}>{() => null}</DataState>}
      {token && session.error && <button className="secondary" onClick={logout}>Cerrar sesión</button>}
      {(!privatePage || !token || user) && content}
    </main>
    <footer className="site-footer">
      <div><strong>Sabores &amp; Rutas Santuario</strong><span>Santuario, Risaralda · Colombia</span></div>
      <div><a href="/#analitica">Analítica de reservas</a><a href="/img/creditos.html">Créditos de fotografía</a></div>
    </footer>
  </>;
}

export default App;
