import { api } from '../../../services/api';
import type { AuthUser, LoginRequest, LoginResponse } from '../types/auth.types';
import { HOME_BY_ROLE } from '../../../router/navItems';

export const authService = {
  // POST /auth/login -> { token, user }
  login: async (req: LoginRequest): Promise<LoginResponse> => (await api.post<LoginResponse>('/auth/login', req)).data,
  effectiveUser: async (token: string): Promise<AuthUser> => {
    const { data } = await api.get<AuthUser>('/users/me', {
      params: { permisos: 1 }, headers: { Authorization: `Bearer ${token}` },
    });
    if (!data || !Number.isSafeInteger(data.id) || data.id <= 0 ||
      !Object.prototype.hasOwnProperty.call(HOME_BY_ROLE, data.rol) ||
      ![data.nombre, data.email, data.rolNombre, data.empresa].every(v => typeof v === 'string') ||
      !Array.isArray(data.permisos) || !data.permisos.every(p => typeof p === 'string')) {
      throw new Error('No se pudo verificar el perfil de la sesión.');
    }
    return data;
  },
  // POST /auth/logout
  logout: async (): Promise<void> => {
    const token = sessionStorage.getItem('sigem_token');
    if (token) await api.post('/auth/logout', undefined, {
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => undefined);
  },
};
