import { api } from '../../../services/api';
import type { DashboardData } from '../types/dashboard.types';

export const dashboardService = {
  // GET /dashboard
  get: async (periodo?:string) => (await api.get<DashboardData>('/dashboard',{params:{periodo}})).data,
};
