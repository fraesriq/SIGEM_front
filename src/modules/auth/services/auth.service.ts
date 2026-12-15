import { api } from '../../../services/api';
import type { LoginRequest, LoginResponse } from '../types/auth.types';

export const authService = {
  // POST /auth/login -> { token, user }
  login: async (req: LoginRequest): Promise<LoginResponse> => (await api.post<LoginResponse>('/auth/login', req)).data,
  // POST /auth/logout
  logout: async (): Promise<void> => {
    const token = sessionStorage.getItem('sigem_token');
    if (token) await api.post('/auth/logout', undefined, {
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => undefined);
  },
};
