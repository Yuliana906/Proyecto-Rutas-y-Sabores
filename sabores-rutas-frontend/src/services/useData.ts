import { useEffect, useState } from 'react';
import { api } from './api';

type Result<T> = { data: T; error?: never } | { data?: never; error: string };

export function useData<T>(path: string | null): { data?: T; error?: string; loading: boolean; reload: () => void } {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<{ key: string; result: Result<T> }>();
  const key = path && `${path}:${version}`;

  useEffect(() => {
    if (!path || !key) return;
    const controller = new AbortController();
    api<{ data: T }>(path, { signal: controller.signal }).then(
      ({ data }) => {
        if (controller.signal.aborted) return;
        const result = data === undefined
          ? { error: 'La API devolvió una respuesta inesperada.' }
          : { data };
        setState({ key, result });
      },
      (error: Error) => {
        if (!controller.signal.aborted) setState({ key, result: { error: error.message } });
      },
    );
    return () => controller.abort();
  }, [path, key]);

  return {
    ...(key && state?.key === key ? state.result : {}),
    loading: Boolean(key && state?.key !== key),
    reload: () => setVersion((previous) => previous + 1),
  };
}
