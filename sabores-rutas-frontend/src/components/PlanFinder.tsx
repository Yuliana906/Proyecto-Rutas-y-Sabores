import { useRef, useState } from 'react';
import { Coffee, Sparkles, Sunset, Utensils, X } from 'lucide-react';
import type { Establecimiento } from '../types';
import { loadPlanCatalog, loadPlanModel, searchPlans } from '../services/planSearch';
import { PlaceCard } from './PlaceCard';
import './PlanFinder.css';

const examples = [
  { label: 'Café y postre', phrase: 'Quiero tomar algo caliente y comer un postre', Icon: Coffee },
  { label: 'Atardecer', phrase: 'Busco un lugar para ver el atardecer', Icon: Sunset },
  { label: 'Comida típica', phrase: 'Quiero probar comida típica de Santuario', Icon: Utensils },
];

type ModelStatus = 'loading' | 'ready' | 'fallback';

export default function PlanFinder() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const modelAttempt = useRef(0);
  const [phrase, setPhrase] = useState('');
  const [modelStatus, setModelStatus] = useState<ModelStatus>('loading');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [result, setResult] = useState<{ query: string; places: Establecimiento[] }>();

  async function prepareModel() {
    const attempt = ++modelAttempt.current;
    setModelStatus('loading');
    try {
      await loadPlanModel();
      if (attempt === modelAttempt.current) setModelStatus('ready');
    } catch {
      if (attempt === modelAttempt.current) setModelStatus('fallback');
    }
  }

  async function search(query: string) {
    if (busy || !query.trim()) return;
    setPhrase(query);
    setBusy(true);
    setError(false);
    setResult(undefined);
    try {
      const entries = await loadPlanCatalog();
      let places;
      try {
        const embed = modelStatus === 'fallback' ? undefined : await loadPlanModel();
        places = await searchPlans(entries, query, embed);
      } catch {
        setModelStatus('fallback');
        places = await searchPlans(entries, query);
      }
      setResult({ query, places });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  const mentionsBudget = result && /\$|\b(?:presupuesto|cop|pesos|barato|económico|económica)\b|\d\s*(?:mil|k)\b|\d[.,]\d{3}\b|\b\d{4,}\b/iu.test(result.query);

  return <>
    <button type="button" className="plan-trigger" aria-haspopup="dialog" onClick={() => {
      dialog.current?.showModal();
      if (modelStatus !== 'fallback') void prepareModel();
    }}>
      <Sparkles aria-hidden="true" size={20} /> Encuentra mi plan
    </button>
    <dialog ref={dialog} className="plan-dialog" aria-labelledby="plan-title">
      <header className="plan-header">
        <h2 id="plan-title"><Sparkles aria-hidden="true" size={19} /> Encuentra tu plan</h2>
        <button type="button" className="plan-close" aria-label="Cerrar" onClick={() => dialog.current?.close()}>
          <X aria-hidden="true" size={20} />
        </button>
      </header>
      <div className="plan-body">
        <form onSubmit={(event) => { event.preventDefault(); void search(phrase.trim()); }}>
          <label htmlFor="plan-phrase">Describe tu plan</label>
          <textarea ref={input} id="plan-phrase" value={phrase} maxLength={320} rows={2}
            placeholder="Quiero ver la puesta del sol y luego tomar café"
            onChange={(event) => setPhrase(event.target.value)} disabled={busy} />
          <div className="plan-controls">
            <div className="plan-examples" role="group" aria-label="Sugerencias">
              {examples.map(({ label, phrase: example, Icon }) => (
                <button type="button" key={label} disabled={busy} onClick={() => {
                  setPhrase(example);
                  input.current?.focus();
                }}>
                  <Icon aria-hidden="true" size={16} /> {label}
                </button>
              ))}
            </div>
            <button disabled={busy || !phrase.trim()}>Buscar mi plan</button>
          </div>
        </form>
        <div role="status" aria-live="polite" className="plan-feedback">
          {modelStatus === 'loading' && <p>Cargando el modelo de búsqueda. La primera vez puede tardar.</p>}
          {modelStatus === 'fallback' && <p>La búsqueda por significado no está disponible. Puedes buscar por palabras.</p>}
          {busy && modelStatus !== 'loading' && <p>Buscando en el catálogo…</p>}
          {result && (result.places.length
            ? <p>{result.places.length === 1 ? 'Encontramos 1 lugar.' : `Encontramos ${result.places.length} lugares.`}</p>
            : <p>No encontramos un lugar relevante. Prueba con otra frase.</p>)}
        </div>
        {modelStatus === 'fallback' && <button type="button" className="secondary" disabled={busy}
          onClick={() => { setResult(undefined); void prepareModel(); }}>Reintentar cargar el modelo</button>}
        {error && <div role="alert">
          <p>No pudimos cargar el catálogo.</p>
          <button type="button" className="secondary" onClick={() => void search(phrase)}>Reintentar búsqueda</button>
        </div>}
        {result && result.places.length > 0 && <>
          {mentionsBudget && <p>El precio promedio de cada tarjeta es una referencia. El catálogo no permite comprobar el costo total de tu plan.</p>}
          <div className="plan-results">{result.places.map((place) => <PlaceCard key={place.id} place={place} priceReference={mentionsBudget} variant="plan" />)}</div>
        </>}
      </div>
    </dialog>
  </>;
}
