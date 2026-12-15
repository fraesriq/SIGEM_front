import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Adjunta el token a cada petición.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('sigem_token');
  if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// El backend envuelve las respuestas en { success, data }: se desenvuelven aquí
// para que los servicios reciban directamente `data`.
// Si responde 401, AuthContext cierra la sesión.
api.interceptors.response.use(
  (res) => {
    const body = res.data as { success?: boolean; data?: unknown } | undefined;
    if (body && typeof body === 'object' && !(body instanceof Blob) && body.success === true && 'data' in body) {
      res.data = body.data;
    }
    return res;
  },
  (err) => {
    const token = sessionStorage.getItem('sigem_token');
    if (err.response?.status === 401 && token && err.config?.headers?.Authorization === `Bearer ${token}`
      && !['/auth/login', '/auth/logout'].includes(err.config?.url)) {
      window.dispatchEvent(new Event('auth:logout'));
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
