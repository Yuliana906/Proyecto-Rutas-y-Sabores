import { Link } from 'react-router-dom';
import { useData } from '../services/useData';
import { useState, type FormEvent } from 'react';
import { guardar } from '../services/api';
import type { Establecimiento, Id, Parada, Ruta, Usuario } from '../types';
import { DataState, Title } from './DataState';
import { CatalogImage } from './CatalogImage';
import { placeImage, routeImage } from '../services/catalogImages';

export function Routes({ user }: { user?: Usuario }) {
  const publicRoutes = useData<Ruta[]>('/rutas/publicas');
  const ownRoutes = useData<Ruta[]>(user ? '/rutas' : null);
  const places = useData<Establecimiento[]>(user ? '/establecimientos?limit=50' : null);
  const [stops, setStops] = useState<Establecimiento[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    await change('/rutas', 'POST', { ...Object.fromEntries(new FormData(form)),
      puntosInteres: stops.map((stop) => ({ establecimiento_id: stop.id })) }, () => {
      form.reset();
      setStops([]);
    });
  }

  async function change(path: string, method: string, body?: object, success?: () => void) {
    setBusy(true);
    setError('');
    try {
      await guardar(path, method, body);
      success?.();
      ownRoutes.reload();
      publicRoutes.reload();
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function remove(id: Id) {
    if (window.confirm('¿Eliminar esta ruta y sus paradas?')) void change(`/rutas/${id}`, 'DELETE');
  }

  return <>
    <Title title="Rutas por Santuario" description="Explora itinerarios entre cafetales, miradores y la cocina del pueblo." image="paisaje-tatama-desde-pueblo-rico" />
    <DataState query={publicRoutes}>{(items) => items.length ? <div className="places-grid">{items.map((route) =>
      <article className="place-card" key={route.id}>
        <CatalogImage className="card-img" src={route.imagen_portada} catalogSrc={routeImage(route.nombre)} />
        <div className="card-content"><h2>{route.nombre}</h2><p>{route.descripcion}</p><p>Paradas: {route.total_paradas}</p>
          <Link className="button secondary" to={`/r/${route.token_publico}`}>Ver itinerario</Link></div>
      </article>)}</div> : <p className="status">Aún no hay rutas públicas.</p>}</DataState>
    {user ? <>
      <h2>Mis rutas</h2>
      <DataState query={ownRoutes}>{(items) => items.length ? <ul className="entry-list">{items.map((route) => <li key={route.id} className="surface actions">
        <CatalogImage className="route-thumbnail" src={route.imagen_portada} catalogSrc={routeImage(route.nombre)} />
        {route.es_publica ? <Link to={`/r/${route.token_publico}`}>{route.nombre}</Link> : <strong>{route.nombre}</strong>}
        <button className="danger" disabled={busy} onClick={() => remove(route.id)}>Eliminar</button>
      </li>)}</ul> : <p className="status">Aún no has creado rutas.</p>}</DataState>
      <DataState query={places}>{(items) => items.length ? <form className="surface form" onSubmit={save}>
        <h3>Crea una ruta pública</h3>
        <label>Nombre<input name="nombreRuta" required maxLength={120} /></label>
        <label>Descripción<textarea name="descripcion" /></label>
        <label>Agregar parada<select value="" onChange={(event) => {
          const item = items.find((place) => String(place.id) === event.target.value);
          if (item) setStops([...stops, item]);
        }}><option value="">Selecciona un establecimiento</option>
          {items.map((place) => <option key={place.id} value={place.id}>{place.nombre}</option>)}
        </select></label>
        <ol>{stops.map((stop, index) => <li key={index}>{stop.nombre}{' '}
          <button className="secondary" type="button" onClick={() => setStops(stops.filter((_, i) => i !== index))}>Quitar</button>
        </li>)}</ol>
        <button aria-busy={busy} disabled={busy || !stops.length}>{busy ? 'Guardando…' : 'Publicar ruta'}</button>
      </form> : <p className="status">No hay establecimientos para agregar.</p>}</DataState>
      {error && <p role="alert" className="status error">{error}</p>}
    </> : <p className="status"><Link to="/login">Inicia sesión</Link> para crear tus propias rutas.</p>}
  </>;
}

export function RouteDetail({ token }: { token: string }) {
  const route = useData<Ruta & { paradas: Parada[] }>(`/rutas/publica/${encodeURIComponent(token)}`);
  return <DataState query={route}>{(item) => <>
    <Link to="/rutas">← Todas las rutas</Link>
    <header className="detail surface">
      <CatalogImage src={item.imagen_portada} catalogSrc={routeImage(item.nombre)} />
      <div><h1>{item.nombre}</h1>{item.descripcion && <p>{item.descripcion}</p>}</div>
    </header>
    <h2>Paradas del recorrido</h2>
    {item.paradas.length ? <ol className="entry-list stops">{item.paradas.map((stop, index) => <li className="surface" key={index}>
      <CatalogImage src={stop.imagen_portada} catalogSrc={placeImage(stop.nombre)} />
      <div><h3><Link to={`/establecimientos/${stop.id}`}>{stop.nombre}</Link></h3>
        <p>{stop.direccion}</p>{stop.nota && <p>{stop.nota}</p>}
        {stop.latitud != null && stop.longitud != null && <a href={`https://www.openstreetmap.org/?mlat=${stop.latitud}&mlon=${stop.longitud}#map=17/${stop.latitud}/${stop.longitud}`}>Ver en el mapa</a>}
      </div>
    </li>)}</ol> : <p className="status">La ruta aún no tiene paradas.</p>}
  </>}</DataState>;
}
