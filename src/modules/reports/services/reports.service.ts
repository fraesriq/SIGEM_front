import { api } from '../../../services/api';
import { downloadBlob } from '../../../utils/downloadBlob';
import type { FormatoReporte } from '../types/reports.types';
import type { FilaCobros } from '../types/reports.types';

export const reportsService = {
  resumenCobros: async (desde: string, hasta: string) =>
    (await api.get<FilaCobros[]>('/reportes/resumen-cobros', { params: {desde,hasta} })).data,
  // GET /reportes/:id?format=xlsx|pdf (blob). El PDF y el Excel los genera el backend.
  download: async (id: string, formato: FormatoReporte) => {
    const { data } = await api.get<Blob>(`/reportes/${id}`, { params: { format: formato }, responseType: 'blob' });
    downloadBlob(data, `${id}.${formato}`);
  },
};
