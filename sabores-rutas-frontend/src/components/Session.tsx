import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { api } from '../services/api';
import './Session.css';

type FieldName = 'nombre' | 'email' | 'password' | 'telefono' | 'acepta_politica';
type FieldErrors = Partial<Record<FieldName, string>>;

const required: Record<FieldName, string> = {
  nombre: 'Escribe tu nombre.',
  email: 'Escribe tu correo electrónico.',
  password: 'Escribe tu contraseña.',
  telefono: 'Escribe tu número de celular.',
  acepta_politica: 'Acepta el tratamiento de datos para crear tu cuenta.',
};

function Field({ name, label, error, visible, toggle, eyeIcon, ...props }: InputHTMLAttributes<HTMLInputElement> & {
  name: FieldName;
  label: string;
  error?: string;
  visible?: boolean;
  toggle?: () => void;
  eyeIcon?: boolean;
}) {
  return <div className="session-field">
    <label htmlFor={name}>{label}</label>
    <div className={`session-input ${toggle ? 'session-input-password' : ''}`}>
      <input {...props} id={name} name={name} aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined} />
      {toggle && <button type="button" className="tertiary password-toggle" onClick={toggle}
        aria-controls={name} aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
        {eyeIcon ? (visible ? <EyeOff aria-hidden="true" size={19} /> : <Eye aria-hidden="true" size={19} />)
          : visible ? 'Ocultar' : 'Mostrar'}
      </button>}
    </div>
    {error && <small className="error" id={`${name}-error`}>{error}</small>}
  </div>;
}

export default function Session({ registro, onAuthenticated }: { registro: boolean; onAuthenticated: (token: string) => void }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const errors: FieldErrors = {};
    let firstInvalid: HTMLInputElement | undefined;
    for (const input of form.querySelectorAll('input')) {
      const name = input.name as FieldName;
      if (input.validity.valueMissing) errors[name] = required[name];
      if (input.validity.typeMismatch) errors[name] = 'Escribe un correo válido, por ejemplo nombre@correo.com.';
      if (input.validity.tooShort) errors[name] = 'Usa al menos 6 caracteres.';
      if (input.validity.patternMismatch) errors[name] = 'Escribe 10 dígitos y comienza por 3.';
      if (errors[name]) firstInvalid ??= input;
    }
    setError('');
    setFieldErrors(errors);
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const fields = new FormData(form);
    const payload = { ...Object.fromEntries(fields), ...(registro && { acepta_politica: fields.has('acepta_politica') }) };
    setBusy(true);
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

  return <div className={registro ? 'session-layout' : 'session-layout login-layout'}>
    {registro ? <aside className="session-photo" aria-label="Balcones de la Calle Real en Santuario, Risaralda">
      <div>
        <p>Santuario, Risaralda</p>
        <h2>Sabores &amp; Rutas</h2>
        <p>Tu próxima parada empieza en Santuario.</p>
      </div>
    </aside> : <img className="login-photo" src="/img/cafe-colombiano-en-rama.webp"
      alt="Frutos verdes y maduros en una rama de café colombiano" width={960} height={720} fetchPriority="high" />}
    <section className="session-card" aria-labelledby="session-title">
      <h1 id="session-title">{registro ? 'Crea tu cuenta' : 'Inicia sesión'}</h1>
      {!registro && <p className="login-intro">Accede a tus reservas</p>}
      {state?.message && <p className="session-notice" role="status">{state.message}</p>}
      <form className="form session-form" onSubmit={submit} noValidate onInput={(event) => {
        const name = (event.target as HTMLInputElement).name as FieldName;
        if (fieldErrors[name]) setFieldErrors({ ...fieldErrors, [name]: undefined });
      }}>
        {registro && <Field name="nombre" label="Nombre" error={fieldErrors.nombre}
          maxLength={100} autoComplete="name" required />}
        <Field name="email" label="Correo electrónico" error={fieldErrors.email}
          type="email" maxLength={100} autoComplete="email" required />
        <Field name="password" label="Contraseña" error={fieldErrors.password}
          type={visible ? 'text' : 'password'} minLength={registro ? 6 : undefined}
          autoComplete={registro ? 'new-password' : 'current-password'} required
          visible={visible} eyeIcon={!registro} toggle={() => setVisible(!visible)} />
        {registro && <>
          <Field name="telefono" label="Celular colombiano" error={fieldErrors.telefono}
            type="tel" pattern="3[0-9]{9}" autoComplete="tel-national" required />
          <div className="session-field">
            <label className="inline" htmlFor="acepta_politica">
              <input id="acepta_politica" name="acepta_politica" type="checkbox" required
                aria-invalid={fieldErrors.acepta_politica ? true : undefined}
                aria-describedby={fieldErrors.acepta_politica ? 'politica-error' : undefined} />
              Acepto el tratamiento de mis datos para gestionar mis reservas.
            </label>
            {fieldErrors.acepta_politica && <small className="error" id="politica-error">{fieldErrors.acepta_politica}</small>}
          </div>
        </>}
        {error && <p className="status error" role="alert">{error}</p>}
        <button disabled={busy} aria-busy={busy}>{busy ? registro ? 'Creando cuenta…' : 'Entrando…' : registro ? 'Registrarme' : 'Entrar'}</button>
      </form>
      <div className="session-switch">
        <span>{registro ? '¿Ya estás registrado?' : '¿No tienes una cuenta?'}</span>
        <Link className="button tertiary" to={registro ? '/login' : '/registro'} state={state}>{registro ? 'Inicia sesión' : 'Crear una cuenta'}</Link>
      </div>
    </section>
  </div>;
}
