import { api } from '../../../services/api';
import type { LoginRequest, LoginResponse } from '../types/auth.types';

export const authService = {
  // POST /auth/login -> { token, user }
  login: async (req: LoginRequest): Promise<LoginResponse> => (await api.post<LoginResponse>('/auth/login', req)).data,
  // POST /auth/logout
  logout: async (): Promise<void> => { await api.post('/auth/logout').catch(() => undefined); },
};
