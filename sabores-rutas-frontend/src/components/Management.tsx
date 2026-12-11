import { Link } from 'react-router-dom';
import { cop } from '../services/presentation';
import { useData } from '../services/useData';
import { useState, type FormEvent, type ReactNode } from 'react';
import { api, guardar } from '../services/api';
import type { Categoria, Establecimiento, MenuPlato, Reserva, Usuario } from '../types';
import { DataState, Title } from './DataState';

function Editor({ path, method, children, done, label }: {
  path: string; method: string; children: ReactNode; done: () => void; label: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const availability = form.elements.namedItem('disponible') as HTMLInputElement | null;
    setBusy(true);
    setError('');
    try {
      await guardar(path, method, { ...fields, ...(availability && { disponible: availability.checked }) });
      if (method === 'POST') form.reset();
      done();
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return <form className="surface form" onSubmit={submit}>
    {children}
    {error && <p className="error" role="alert">{error}</p>}
    <button aria-busy={busy} disabled={busy}>{busy ? 'Guardando…' : label}</button>
  </form>;
}

function PlaceFields({ item, categories }: { item?: Establecimiento; categories: Categoria[] }) {
  return <>
    <label>Nombre<input name="nombre" required maxLength={150} defaultValue={item?.nombre} /></label>
    <label>Categoría<select name="categoria_id" required defaultValue={item?.categoria_id ?? ''}>
      <option value="">Selecciona una categoría</option>
      {categories.map((category) => <option key={category.id} value={category.id}>{category.nombre}</option>)}
    </select></label>
    <label>Descripción<textarea name="descripcion" defaultValue={item?.descripcion ?? ''} /></label>
    <label>Dirección<input name="direccion" required maxLength={255} defaultValue={item?.direccion} /></label>
    <div className="field-grid">
      <label>Latitud<input name="latitud" type="number" required step="0.00000001" min="-90" max="90" defaultValue={item?.latitud} /></label>
      <label>Longitud<input name="longitud" type="number" required step="0.00000001" min="-180" max="180" defaultValue={item?.longitud} /></label>
    </div>
    <label>Precio promedio (COP)<input name="precio_promedio" type="number" required step="0.01" min="0" max="99999999.99" defaultValue={item?.precio_promedio ?? 0} /></label>
    <label>URL o ruta de la foto de portada<input name="imagen_portada" maxLength={255} defaultValue={item?.imagen_portada ?? ''} /></label>
  </>;
}

function DishFields({ item }: { item?: MenuPlato }) {
  return <>
    <label>Nombre del plato<input name="nombre_plato" maxLength={100} required defaultValue={item?.nombre_plato} /></label>
    <label>Descripción<textarea name="descripcion" defaultValue={item?.descripcion ?? ''} /></label>
    <label>Precio (COP)<input name="precio" type="number" step="0.01" min="0" max="99999999.99" required defaultValue={item?.precio} /></label>
    <label>Alérgenos<input name="alergenos" maxLength={255} defaultValue={item?.alergenos ?? ''} /></label>
    <label>URL o ruta de la foto<input name="imagen_url" maxLength={255} defaultValue={item?.imagen_url ?? ''} /></label>
    {item && <label className="inline"><input type="checkbox" name="disponible" defaultChecked={item.disponible} /> Disponible</label>}
  </>;
}

export default function Management({ user, admin }: { user?: Usuario; admin: boolean }) {
  const allowed = user?.rol === (admin ? 'ADMIN' : 'PROPIETARIO');
  const places = useData<Establecimiento[]>(allowed ? '/establecimientos/gestion' : null);
  const categories = useData<Categoria[]>(allowed ? '/categorias' : null);
  const [selected, setSelected] = useState('');
  const [notice, setNotice] = useState('');
  const item = places.data?.find((place) => String(place.id) === selected);
  return <>
    <Title title={admin ? 'Administración' : 'Panel de propietario'} image="ruta-sabores-tradicionales-de-santuario" />
    {!allowed ? <p className="status">{user ? 'Tu cuenta no tiene acceso a este panel.' : <Link to="/login">Inicia sesión para acceder</Link>}</p> :
      <DataState query={categories}>{(options) => <>
        {notice && <p className="status" role="status">{notice}</p>}
        <details className="surface"><summary>Nuevo establecimiento</summary>
          {options.length ? <Editor path="/establecimientos" method="POST" label="Crear establecimiento" done={() => {
            setNotice('Establecimiento creado.'); places.reload();
          }}><PlaceFields categories={options} /></Editor> : <p className="status">No hay categorías disponibles.</p>}
        </details>
        <h2>Establecimientos</h2>
        <DataState query={places}>{(items) => items.length ? <label>Selecciona un establecimiento
          <select value={selected} onChange={(event) => { setSelected(event.target.value); setNotice(''); }}>
            <option value="">Seleccionar</option>
            {items.map((place) => <option key={place.id} value={place.id}>{place.nombre}</option>)}
          </select>
        </label> : <p className="status">Aún no hay establecimientos para gestionar.</p>}</DataState>
        {item && <ManagePlace key={item.id} item={item} categories={options} reload={(deleted) => {
          setNotice(deleted ? 'Establecimiento eliminado.' : 'Establecimiento actualizado.');
          if (deleted) setSelected('');
          places.reload();
        }} />}
      </>}</DataState>}
  </>;
}

function ManagePlace({ item, categories, reload }: {
  item: Establecimiento; categories: Categoria[]; reload: (deleted?: boolean) => void;
}) {
  const path = `/establecimientos/${item.id}`;
  const menu = useData<MenuPlato[]>(`${path}/menu/gestion`);
  const reservations = useData<Reserva[]>(`/reservas/local/${item.id}`);
  const [qr, setQr] = useState<{ url: string; qr: string }>();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean }>();

  async function action(task: () => Promise<unknown>, message: string, done?: () => void) {
    setBusy(true);
    setFeedback(undefined);
    try {
      await task();
      setFeedback({ text: message });
      done?.();
    } catch (error) {
      setFeedback({ text: (error as Error).message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div className="section-heading"><h2>{item.nombre}</h2><Link to={path}>Ver página pública</Link></div>
    {feedback && <p className={feedback.error ? 'status error' : 'status'} role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
    <details className="surface"><summary>Editar establecimiento</summary>
      <Editor path={path} method="PUT" label="Guardar establecimiento" done={() => reload()}><PlaceFields item={item} categories={categories} /></Editor>
      <button className="secondary" disabled={busy} onClick={() => {
        if (window.confirm('¿Eliminar el establecimiento y sus registros asociados?')) void action(() => guardar(path, 'DELETE'), 'Eliminado.', () => reload(true));
      }}>Eliminar establecimiento</button>
    </details>
    <details className="surface"><summary>Menú y código QR</summary>
      <div className="actions"><button disabled={busy} onClick={() => void action(async () => {
        const result = await api<{ data: { url: string; qr: string } }>(`${path}/qr`);
        setQr(result.data);
      }, 'Código QR generado.')}>Generar código QR</button></div>
      {qr && <Link to={`/menu/${item.id}`}><img width="160" height="160" src={qr.qr} alt="Código QR del menú" /></Link>}
      <Editor path="/menu/plato" method="POST" label="Agregar plato" done={() => {
        setFeedback({ text: 'Plato creado.' }); menu.reload();
      }}>
        <input type="hidden" name="establecimiento_id" value={item.id} /><DishFields />
      </Editor>
      <DataState query={menu}>{(dishes) => dishes.length ? dishes.map((dish) => <details key={dish.id} className="surface">
        <summary>{dish.nombre_plato} · {cop.format(Number(dish.precio))} · {dish.disponible ? 'Disponible' : 'Oculto'}</summary>
        <Editor path={`/menu/plato/${dish.id}`} method="PUT" label="Guardar plato" done={() => {
          setFeedback({ text: 'Plato actualizado.' }); menu.reload();
        }}><DishFields item={dish} /></Editor>
        <button className="secondary" disabled={busy} onClick={() => {
          if (window.confirm('¿Eliminar este plato?')) void action(() => guardar(`/menu/plato/${dish.id}`, 'DELETE'), 'Plato eliminado.', menu.reload);
        }}>Eliminar plato</button>
      </details>) : <p className="status">Este establecimiento aún no tiene platos.</p>}</DataState>
    </details>
    <h3>Reservas del establecimiento</h3>
    <DataState query={reservations}>{(items) => items.length ? <ul className="entry-list">{items.map((reservation) => <li key={reservation.id} className="surface">
      <strong>{reservation.cliente}</strong> · {reservation.personas} personas · {reservation.estado}
      <p>{new Date(reservation.fecha_reserva).toLocaleString('es-CO', { timeZone: 'America/Bogota' })}</p>
      {(reservation.estado === 'PENDIENTE' || reservation.estado === 'CONFIRMADA') && <div className="actions">
        {(['CONFIRMADA', 'COMPLETADA', 'CANCELADA'] as const).filter((state) => state !== reservation.estado).map((state) =>
          <button key={state} className="secondary" disabled={busy} onClick={() => void action(
            () => guardar(`/reservas/${reservation.id}/estado`, 'PATCH', { estado: state }),
            'Reserva actualizada.', reservations.reload,
          )}>{state === 'CONFIRMADA' ? 'Confirmar' : state === 'COMPLETADA' ? 'Completar' : 'Cancelar'}</button>)}
      </div>}
    </li>)}</ul> : <p className="status">Este establecimiento aún no tiene reservas.</p>}</DataState>
  </>;
}
