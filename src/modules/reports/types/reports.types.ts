import type { Permiso } from '../../auth/types/auth.types';
export interface ReporteDef { id: string; nombre: string; descripcion: string; permiso: Permiso }
export type FormatoReporte = 'xlsx' | 'pdf';
export interface FilaCobros {
  fecha: string; medioPago: string | null; evidencia: 'REGISTRADO' | 'HISTORICO'; ventas: number;
  totalComercial: number; ajusteRedondeo: number | null; montoCobrado: number | null;
}
