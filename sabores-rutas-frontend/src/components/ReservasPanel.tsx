import { useData } from '../services/useData';
import { useState, type FormEvent } from 'react';
import { guardar } from '../services/api';
import type { Establecimiento, Id, Reserva, Usuario } from '../types';
import { DataState, Title } from './DataState';

export default function ReservasPanel({ user }: { user?: Usuario }) {
  const lugares = useData<Establecimiento[]>(user ? '/establecimientos?limit=50' : null);
  const reservas = useData<Reserva[]>(user ? '/reservas/mias' : null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean }>();
  const lugar = new URLSearchParams(location.search).get('lugar') ?? '';

  async function cambiar(path: string, method: string, data: object, text: string, form?: HTMLFormElement) {
    setBusy(true);
    setFeedback(undefined);
    try {
      await guardar(path, method, data);
      form?.reset();
      setFeedback({ text });
      reservas.reload();
    } catch (error) {
      setFeedback({ text: (error as Error).message, error: true });
    } finally {
      setBusy(false);
    }
  }

  function reservar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    void cambiar('/reservas', 'POST', {
      establecimiento_id: fields.get('establecimiento_id'),
      fecha_reserva: new Date(`${fields.get('fecha_reserva')}:00-05:00`).toISOString(),
      personas: Number(fields.get('personas')),
    }, 'Reserva guardada.', form);
  }

  function cancelar(id: Id) {
    void cambiar(`/reservas/${id}/estado`, 'PATCH', { estado: 'CANCELADA' }, 'Reserva cancelada.');
  }

  return <>
    <Title title="Reserva tu experiencia" image="plato-bandeja-paisa-tradicional" />
    {!user ? <p className="status"><a href="/login">Inicia sesión</a> o <a href="/registro">crea una cuenta</a> para reservar.</p> : <>
      <DataState query={lugares}>{(items) => items.length ? <form className="surface form" onSubmit={reservar}>
        <label>Establecimiento<select name="establecimiento_id" required defaultValue={lugar}>
          <option value="">Selecciona un lugar</option>
          {items.map((item) => <option value={item.id} key={item.id}>{item.nombre}</option>)}
        </select></label>
        <label>Fecha y hora de Colombia<input name="fecha_reserva" type="datetime-local" required /></label>
        <label>Personas<input name="personas" type="number" min={1} defaultValue={2} required /></label>
        <button disabled={busy}>{busy ? 'Guardando…' : 'Reservar'}</button>
      </form> : <p className="status">Por ahora no hay establecimientos para reservar.</p>}</DataState>
      {feedback && <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'status error' : 'status'}>{feedback.text}</p>}
      <h2>Mis reservas</h2>
      <DataState query={reservas}>{(items) => items.length ? <div className="surface table-wrap">
        <table><thead><tr><th>Lugar</th><th>Fecha</th><th>Personas</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{items.map((item) => <tr key={item.id}>
            <td><a href={`/establecimientos/${item.establecimiento_id}`}>{item.local ?? item.establecimiento_id}</a></td>
            <td>{new Date(item.fecha_reserva).toLocaleString('es-CO', { timeZone: 'America/Bogota' })}</td>
            <td>{item.personas}</td><td>{item.estado}</td>
            <td>{(item.estado === 'PENDIENTE' || item.estado === 'CONFIRMADA') &&
              <button className="secondary" disabled={busy} onClick={() => cancelar(item.id)}>Cancelar</button>}
              {item.estado === 'COMPLETADA' && <a href={`/establecimientos/${item.establecimiento_id}#resenas`}>Dejar reseña</a>}</td>
          </tr>)}</tbody>
        </table>
      </div> : <p className="status">Aún no tienes reservas.</p>}</DataState>
    </>}
  </>;
}
