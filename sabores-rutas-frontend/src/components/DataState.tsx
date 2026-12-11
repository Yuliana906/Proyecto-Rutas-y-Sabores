import type { ReactNode } from 'react';
import type { useData } from '../services/useData';

export function DataState<T>({ query, children }: {
  query: ReturnType<typeof useData<T>>;
  children: (data: T) => ReactNode;
}) {
  if (query.loading) return <p className="status" role="status">Cargando…</p>;
  if (query.error) return <div className="status error" role="alert">
    <p>{query.error}</p><button className="secondary" onClick={query.reload}>Reintentar</button>
  </div>;
  return query.data === undefined ? null : children(query.data);
}

export function Title({ title, description, image }: { title: string; description?: string; image: string }) {
  return <header className="page-title" style={{ backgroundImage: `linear-gradient(90deg,#24160eed,#24160e45),url(/img/${image}.webp)` }}>
    <h1>{title}</h1>{description && <p>{description}</p>}
  </header>;
}
