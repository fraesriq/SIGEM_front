import { api } from '../../../services/api';
import { downloadBlob } from '../../../utils/downloadBlob';
import type { FilaCobros } from '../types/reports.types';

export type Fuente = 'ventas'|'compras'|'inventario'|'tributario';
export type Tabla = {columnas:string[];filas:(string|number|null)[][]};
const ruta = (fuente:Fuente) => fuente==='tributario'?'/exportacion-contable':`/reportes/${fuente}`;
export const reportsService = {
  resumenCobros: async (desde: string, hasta: string) =>
    (await api.get<FilaCobros[]>('/reportes/resumen-cobros', { params: {desde,hasta} })).data,
  consultar: async (fuente:Fuente,params:Record<string,string>) =>
    (await api.get<Tabla>(ruta(fuente),{params})).data,
  descargar: async (fuente:Fuente,params:Record<string,string>) => {
    const {data} = await api.get<Blob>(ruta(fuente),{params:{...params,formato:'csv'},responseType:'blob'});
    downloadBlob(data,[fuente,params.periodo,params.desde,params.hasta].filter(Boolean).join('-')+'.csv');
  },
};
