const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export async function api<T = { data?: unknown }>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  }).catch((error: unknown) => {
    if (options.signal?.aborted) throw error;
    throw new Error('No se pudo conectar con el servidor. Intenta de nuevo.');
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.message || `No se pudo completar la solicitud (HTTP ${res.status}).`);
  if (!json || typeof json !== 'object') throw new Error('La API devolvió una respuesta inesperada.');
  return json;
}

export function guardar(path: string, method: string, data?: object) {
  return api(path, { method, body: data && JSON.stringify(data) });
}
