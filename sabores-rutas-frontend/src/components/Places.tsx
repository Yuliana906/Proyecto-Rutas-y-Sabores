import { Link } from 'react-router-dom';
import { cop } from '../services/presentation';
import { useData } from '../services/useData';
import { useState, type FormEvent } from 'react';
import type { Categoria, Establecimiento, MenuPlato, Resena, Usuario } from '../types';
import { guardar } from '../services/api';
import { CategoryFilter } from './CategoryFilter';
import { DataState, Title } from './DataState';
import { PlaceCard } from './PlaceCard';
import { CatalogImage } from './CatalogImage';
import { dishImage, placeImage } from '../services/catalogImages';

export function Places({ featured = false }: { featured?: boolean }) {
  const [category, setCategory] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const categories = useData<Categoria[]>('/categorias');
  const params = new URLSearchParams({ page: String(page), limit: featured ? '6' : '12' });
  if (category) params.set('categoria', String(category));
  if (search.trim()) params.set('q', search.trim());
  const places = useData<Establecimiento[]>(`/establecimientos?${params}`);

  return <>
    {featured ? <div id="lugares" className="section-heading"><h2 id="lugares-titulo">Sabores y lugares para descubrir</h2></div>
      : <Title title="Establecimientos" description="Cafés de origen, cocina local y miradores en Santuario." image="ruta-sabores-tradicionales-de-santuario" />}
    <DataState query={categories}>{(items) => items.length ? <CategoryFilter categorias={items} categoriaSeleccionada={category} showIcons={featured}
      onSelectCategoria={(value) => { setCategory(value); setPage(1); }} /> : <p className="status">Aún no hay categorías.</p>}</DataState>
    {!featured && <label className="search">Buscar por nombre<input type="search" value={search} onChange={(event) => {
      setSearch(event.target.value); setPage(1);
    }} /></label>}
    <DataState query={places}>{(items) => <>
      {items.length ? <div className="places-grid">{items.map((place) => <PlaceCard key={place.id} place={place} />)}</div>
        : <p className="status">No encontramos establecimientos con estos filtros.</p>}
      {featured && <Link to="/establecimientos">Ver todos <span aria-hidden="true">→</span></Link>}
      {!featured && <div className="actions">
        {page > 1 && <button className="secondary" onClick={() => setPage(page - 1)}>Anterior</button>}
        {items.length === 12 && <button className="secondary" onClick={() => setPage(page + 1)}>Siguiente</button>}
      </div>}
    </>}</DataState>
  </>;
}

export function PlaceDetail({ id, user, menuOnly }: { id: string; user?: Usuario; menuOnly: boolean }) {
  const place = useData<Establecimiento & { menu: MenuPlato[]; resenas: Resena[] }>(`/establecimientos/${id}`);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean }>();
  const [busy, setBusy] = useState(false);
  const propia = user && place.data?.resenas.find((row) => String(row.usuario_id) === String(user.id));

  async function changeReview(method: 'POST' | 'PUT' | 'DELETE', fields?: FormData) {
    setFeedback(undefined);
    setBusy(true);
    try {
      await guardar(propia ? `/resenas/${propia.id}` : '/resenas', method,
        fields && { ...Object.fromEntries(fields), establecimiento_id: id });
      const message = { POST: 'Reseña publicada.', PUT: 'Reseña actualizada.', DELETE: 'Reseña eliminada.' };
      setFeedback({ text: message[method] });
      place.reload();
    } catch (error) {
      setFeedback({ text: (error as Error).message, error: true });
    } finally {
      setBusy(false);
    }
  }

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void changeReview(propia ? 'PUT' : 'POST', new FormData(event.currentTarget));
  }

  return <DataState query={place}>{(item) => <>
    <Link to="/establecimientos">← Establecimientos</Link>
    <div className="detail surface">
      <CatalogImage src={item.imagen_portada} catalogSrc={placeImage(item.nombre)} />
      <div><h1>{item.nombre}</h1><p>{item.descripcion}</p><p>{item.direccion}</p>
        {Number(item.valoracion_prom) > 0 && <p>★ {item.valoracion_prom} de 5</p>}
        <Link className="button" to={`/reservas?lugar=${item.id}`}>Reservar</Link>
      </div>
    </div>
    <section id="menu"><h2>Menú</h2>
      {item.menu.length ? <div className="places-grid">{item.menu.map((plato) => <article className="surface food-card" key={plato.id}>
        <CatalogImage src={plato.imagen_url} catalogSrc={dishImage(item.nombre, plato.nombre_plato)} />
        <h3>{plato.nombre_plato}</h3><p>{plato.descripcion}</p><strong>{cop.format(Number(plato.precio))}</strong>
        {plato.alergenos && <p>Alérgenos: {plato.alergenos}</p>}
      </article>)}</div> : <p className="status">Este establecimiento aún no tiene platos disponibles.</p>}
    </section>
    {!menuOnly && <section id="resenas"><h2>Reseñas</h2>
      {item.resenas.length ? <ul className="entry-list">{item.resenas.map((row) => <li className="surface" key={row.id}>
        <strong>{row.autor}</strong> · ★ {row.calificacion} de 5
        {row.comentario && <p>{row.comentario}</p>}
      </li>)}</ul> : <p className="status">Aún no hay reseñas.</p>}
      {user ? <form key={propia?.id ?? 'nueva'} className="surface form" onSubmit={review}>
        <h3>{propia ? 'Edita tu reseña' : 'Reseña tu visita'}</h3>
        {!propia && <p>Necesitas una reserva completada en este establecimiento.</p>}
        <label>Calificación<select name="calificacion" defaultValue={propia?.calificacion ?? 5}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating}>{rating}</option>)}</select></label>
        <label>Comentario<textarea name="comentario" defaultValue={propia?.comentario ?? ''} /></label>
        <div className="actions">
          <button aria-busy={busy} disabled={busy}>{busy ? 'Guardando…' : propia ? 'Guardar cambios' : 'Publicar reseña'}</button>
          {propia && <button type="button" className="danger" disabled={busy} onClick={() => {
            if (window.confirm('¿Eliminar tu reseña?')) void changeReview('DELETE');
          }}>Eliminar reseña</button>}
        </div>
      </form> : <p><Link to="/login">Inicia sesión</Link> para dejar una reseña.</p>}
      {feedback && <p className={feedback.error ? 'status error' : 'status'} role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
    </section>}
  </>}</DataState>;
}
