import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { useData } from './services/useData';
import './App.css';
import './Home.css';
import Dashboard from './components/Dashboard';
import HomeHero from './components/HomeHero';
import ReservasPanel from './components/ReservasPanel';
import Session from './components/Session';
import Management from './components/Management';
import { Places, PlaceDetail } from './components/Places';
import { Routes as CatalogRoutes, RouteDetail } from './components/Routes';
import { DataState } from './components/DataState';
import { Navbar } from './components/Navbar';
import type { Usuario } from './types';

function Home() {
  return <>
    <HomeHero />
    <section className="home-catalog" aria-labelledby="lugares-titulo"><Places featured /></section>
    <div className="home-links">
      <Link to="/rutas" style={{ backgroundImage: 'linear-gradient(0deg,#20130ee8,#20130e20),url(/img/paisaje-tatama-desde-pueblo-rico.webp)' }}><h2>Rutas turísticas</h2><span>Explora las paradas del recorrido →</span></Link>
      <Link to="/reservas" style={{ backgroundImage: 'linear-gradient(0deg,#20130ee8,#20130e20),url(/img/plato-bandeja-paisa-tradicional.webp)' }}><h2>Reserva tu visita</h2><span>Elige un lugar y una fecha →</span></Link>
    </div>
    <section id="analitica"><Dashboard /></section>
  </>;
}

function PlacePage({ user, menuOnly = false }: { user?: Usuario; menuOnly?: boolean }) {
  const { id = '' } = useParams();
  return /^\d+$/.test(id) ? <PlaceDetail key={id} id={id} menuOnly={menuOnly} user={user} /> : <NotFound />;
}

function RoutePage() {
  const { token = '' } = useParams();
  return /^[\w-]+$/.test(token) ? <RouteDetail token={token} /> : <NotFound />;
}

function NotFound() {
  return <p className="status">No encontramos esta página. <Link to="/">Volver al inicio</Link></p>;
}

function Protected({ token, user, message, children }: {
  token: string | null;
  user?: Usuario;
  message: string;
  children: ReactNode;
}) {
  const { pathname, search, hash } = useLocation();
  if (!token) return <Navigate to="/login" replace state={{ message, returnTo: pathname + search + hash }} />;
  return user ? children : null;
}

function NavigationScroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    const scrollToAnchor = () => {
      const anchor = document.getElementById(hash.slice(1));
      anchor?.scrollIntoView();
      return Boolean(anchor);
    };
    if (scrollToAnchor()) return;
    const observer = new MutationObserver(() => { if (scrollToAnchor()) observer.disconnect(); });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname, hash]);
  return null;
}

function App() {
  const pathname = useLocation().pathname.replace(/\/$/, '');
  const home = pathname === '';
  const login = pathname === '/login';
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const session = useData<Usuario>(token ? '/auth/me' : null);
  const user = session.data;
  const logout = () => { localStorage.removeItem('token'); setToken(null); };

  return <>
    <NavigationScroll />
    <a className="skip" href="#contenido">Saltar al contenido</a>
    <Navbar user={user} logout={logout} variant={home ? 'home' : login ? 'login' : undefined} />
    <main className={home ? 'shell home-shell' : login ? 'shell login-shell' : 'shell'} id="contenido">
      {token && (session.loading || session.error) && <DataState query={session}>{() => null}</DataState>}
      {token && session.error && <button className="tertiary" onClick={logout}>Cerrar sesión</button>}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/establecimientos" element={<Places />} />
        <Route path="/establecimientos/:id" element={<PlacePage user={user} />} />
        <Route path="/menu/:id" element={<PlacePage user={user} menuOnly />} />
        <Route path="/rutas" element={<CatalogRoutes user={user} />} />
        <Route path="/r/:token" element={<RoutePage />} />
        <Route path="/login" element={<Session key="login" registro={false} onAuthenticated={setToken} />} />
        <Route path="/registro" element={<Session key="registro" registro onAuthenticated={setToken} />} />
        <Route path="/reservas" element={<Protected token={token} user={user} message="Inicia sesión para ver tus reservas">
          <ReservasPanel />
        </Protected>} />
        <Route path="/propietario" element={<Protected token={token} user={user} message="Inicia sesión para gestionar tu negocio">
          <Management user={user} admin={false} />
        </Protected>} />
        <Route path="/admin" element={<Protected token={token} user={user} message="Inicia sesión para acceder al panel de administración">
          <Management user={user} admin />
        </Protected>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <footer className="site-footer">
      <div><strong>Sabores &amp; Rutas Santuario</strong><span>Santuario, Risaralda · Colombia</span></div>
      <div><Link to="/#analitica">Analítica de reservas</Link><a href="/img/creditos.html">Créditos de fotografía</a></div>
    </footer>
  </>;
}

export default App;
