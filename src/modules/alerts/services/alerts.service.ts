import { api } from '../../../services/api';
import type { Alerta } from '../types/alerts.types';

export const alertsService = {
  // GET /alertas
  getAll: async () => (await api.get<Alerta[]>('/alertas')).data,
  // PATCH /alertas/:id/leida
  marcarLeida: async (id: number) => (await api.patch<{ ok: boolean }>(`/alertas/${id}/leida`)).data,
};
