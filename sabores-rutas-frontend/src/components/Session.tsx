import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, type FormEvent } from 'react';
import { api } from '../services/api';
import { Title } from './DataState';

export default function Session({ registro, onAuthenticated }: { registro: boolean; onAuthenticated: (token: string) => void }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const payload = { ...Object.fromEntries(fields), ...(registro && { acepta_politica: fields.has('acepta_politica') }) };
    setBusy(true);
    setError('');
    try {
      const result = await api<{ token: string }>(registro ? '/auth/register' : '/auth/login', {
        method: 'POST', body: JSON.stringify(payload),
      });
      localStorage.setItem('token', result.token);
      onAuthenticated(result.token);
      navigate(state?.returnTo ?? '/reservas', { replace: true });
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Title title={registro ? 'Crea tu cuenta' : 'Inicia sesión'} image="cafe-colombiano-en-rama" />
    {state?.message && <p className="status" role="status">{state.message}</p>}
    <form className="surface form narrow" onSubmit={submit}>
      {registro && <label>Nombre<input name="nombre" maxLength={100} autoComplete="name" required /></label>}
      <label>Correo electrónico<input name="email" type="email" maxLength={100} autoComplete="email" required /></label>
      <label>Contraseña<input name="password" type="password" minLength={registro ? 6 : undefined} autoComplete={registro ? 'new-password' : 'current-password'} required /></label>
      {registro && <>
        <label>Celular colombiano<input name="telefono" type="tel" pattern="3[0-9]{9}" autoComplete="tel-national" required /></label>
        <label className="inline"><input name="acepta_politica" type="checkbox" required /> Acepto el tratamiento de mis datos para gestionar mis reservas.</label>
      </>}
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Enviando…' : registro ? 'Registrarme' : 'Entrar'}</button>
      <Link to={registro ? '/login' : '/registro'} state={state}>{registro ? 'Ya tengo una cuenta' : 'Crear una cuenta'}</Link>
    </form>
  </>;
}
