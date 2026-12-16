import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Requests started before a cache boundary cannot publish data into the next session.
let generation = 0;
const generations = new WeakMap<object, number>();
export function discardProtectedResponses() { generation++; }
// A remounted query may repeat a denied GET. Keep its error, not another remount.
const deniedReads = new Set<string>();
export function resetDeniedReads() { deniedReads.clear(); }

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('sigem_token');
  if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`;
  generations.set(config, generation);
  return config;
}, undefined, { synchronous: true });

function stale(config: { url?: string; headers?: { Authorization?: unknown } }) {
  if (!config.headers?.Authorization || ['/auth/login', '/auth/logout'].includes(config.url ?? '')) return false;
  return generations.get(config) !== generation ||
    config.headers.Authorization !== `Bearer ${sessionStorage.getItem('sigem_token')}`;
}

// El backend envuelve las respuestas en { success, data }: se desenvuelven aquí
// para que los servicios reciban directamente `data`.
// Si responde 401, AuthContext cierra la sesión.
api.interceptors.response.use(
  (res) => {
    if (stale(res.config)) throw new Error('La sesión ha cambiado.');
    if (res.config.method === 'get') deniedReads.delete(api.getUri(res.config));
    const body = res.data as { success?: boolean; data?: unknown } | undefined;
    if (body && typeof body === 'object' && !(body instanceof Blob) && body.success === true && 'data' in body) {
      res.data = body.data;
    }
    return res;
  },
  (err) => {
    const token = sessionStorage.getItem('sigem_token');
    if (token && err.config?.headers?.Authorization === `Bearer ${token}` && !stale(err.config)
      && !['/auth/login', '/auth/logout'].includes(err.config?.url)) {
      if (err.response?.status === 401) window.dispatchEvent(new Event('auth:logout'));
      if (err.response?.status === 403 && err.config.url !== '/users/me') {
        const read = err.config.method === 'get' ? api.getUri(err.config) : null;
        if (!read || !deniedReads.has(read)) {
          if (read) deniedReads.add(read);
          window.dispatchEvent(new Event('auth:denied'));
        }
      }
    }
    return Promise.reject(err);
  },
);

/** Devuelve el mensaje de error del backend ({ error: { message } }); si no hay, un texto genérico. */
export function getErrorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    if (!e.response) return 'No se pudo conectar con el servidor';
    const data = e.response.data as { message?: string; error?: { message?: string } } | undefined;
    return data?.error?.message ?? data?.message ?? 'Error de comunicación con el servidor';
  }
  return e instanceof Error ? e.message : 'Error inesperado';
}
