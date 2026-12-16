export interface DashboardData {
  periodo:string;
  ventasPeriodo:number;
  comprasPeriodo:number;
  margenPeriodo:number;
  margenPctPeriodo:number;
  lotesProximos:number;
  lotesVencidos:number;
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
