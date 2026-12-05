export interface DashboardData {
  ventasHoy: number;
  margenMes: number;
  porCobrar: number;
  porCobrarVencido: number;
  comprasMes: number;
  porPagar: number;
  bajoMinimo: number;
  sobrestock: number;
  rcvConciliados: number;
  rcvTotal: number;
  ventasAyer?: number;       // para comparar con ventasHoy
  margenPct?: number;        // margen del mes en %
  periodoRcv?: string;       // AAAA-MM del RCV mostrado
  ventasSemana: { dia: string; total: number }[];
}
