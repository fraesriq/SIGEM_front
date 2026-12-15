import { api } from '../../../services/api';
import type { Conciliacion, DetalleDocumento, DocumentoTributario, ResultadoImportacion } from '../types/documents.types';

export type TipoImportacion = 'XML_DTE' | 'RCV_COMPRAS' | 'RCV_VENTAS';

export const documentsService = {
  // GET /documentos
  getDocumentos: async () => (await api.get<DocumentoTributario[]>('/documentos')).data,
  detalle: async (id:number) => (await api.get<DetalleDocumento>(`/documentos/${id}`)).data,
  // GET /documentos/:id/xml (blob)
  descargarXml: async (id: number) => (await api.get<Blob>(`/documentos/${id}/xml`, { responseType: 'blob' })).data,
  // El período XML se obtiene de la fecha de emisión; no depende del mes de carga.
  importarXml: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    form.append('tipo', 'XML_DTE');
    return (await api.post<ResultadoImportacion>('/importaciones', form, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
  },
  // GET /rcv/conciliacion?periodo=AAAA-MM
  getConciliacion: async (periodo: string) => (await api.get<Conciliacion>('/rcv/conciliacion', { params: { periodo } })).data,
  // GET /rcv/conciliacion/exportar?periodo=AAAA-MM (blob Excel/CSV)
  exportarConciliacion: async (periodo: string) =>
    (await api.get<Blob>('/rcv/conciliacion/exportar', { params: { periodo }, responseType: 'blob' })).data,
};
