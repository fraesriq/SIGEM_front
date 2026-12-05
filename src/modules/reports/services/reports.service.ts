import { api } from '../../../services/api';
import { downloadBlob } from '../../../utils/downloadBlob';
import type { FormatoReporte } from '../types/reports.types';

export const reportsService = {
  // GET /reportes/:id?format=xlsx|pdf (blob). El PDF y el Excel los genera el backend.
  download: async (id: string, formato: FormatoReporte) => {
    const { data } = await api.get<Blob>(`/reportes/${id}`, { params: { format: formato }, responseType: 'blob' });
    downloadBlob(data, `${id}.${formato}`);
  },
};
