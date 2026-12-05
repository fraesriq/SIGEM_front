import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Adjunta el token a cada petición.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('sigem_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si el backend responde 401, AuthContext cierra la sesión.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) window.dispatchEvent(new Event('auth:logout'));
    return Promise.reject(err);
  },
);

/** Devuelve el campo `message` del backend; si no hay, un texto genérico. */
export function getErrorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    return (e.response?.data as { message?: string } | undefined)?.message ?? 'Error de comunicación con el servidor';
  }
  return e instanceof Error ? e.message : 'Error inesperado';
}
