import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Form } from 'react-bootstrap';
import DataTable from '../../../components/ui/DataTable';
import { getErrorMessage } from '../../../services/api';
import { reportsService } from '../services/reports.service';

const moneda = new Intl.NumberFormat('es-CL', {style:'currency',currency:'CLP',maximumFractionDigits:2});
const mostrar = (n: number | null) => n === null ? 'Sin desglose' : moneda.format(n);

export default function ResumenCobros() {
  const hoy = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const [desde,setDesde] = useState(hoy), [hasta,setHasta] = useState(hoy);
  const valido = !!desde && !!hasta && hasta >= desde;
  const {data,error,isFetching} = useQuery({queryKey:['resumen-cobros',desde,hasta],enabled:valido,
    queryFn:()=>reportsService.resumenCobros(desde,hasta)});
  return <section className="mb-4" aria-label="Resumen de cobros">
    <h2 className="h5">Resumen de cobros</h2>
    <p className="text-muted">Importes registrados por fecha y medio de pago. Las ventas históricas sin desglose no se recalculan.</p>
    <div className="d-flex flex-wrap gap-3 mb-3">
      <Form.Group controlId="cobros-desde"><Form.Label>Desde</Form.Label><Form.Control type="date" value={desde} onChange={e=>setDesde(e.target.value)}/></Form.Group>
      <Form.Group controlId="cobros-hasta"><Form.Label>Hasta</Form.Label><Form.Control type="date" min={desde} value={hasta} onChange={e=>setHasta(e.target.value)}/></Form.Group>
    </div>
    {!valido ? <Alert variant="warning">Indica un período válido.</Alert> : error ? <Alert variant="danger">{getErrorMessage(error)}</Alert> :
      <DataTable data={data} loading={isFetching} rowKey={r=>`${r.fecha}:${r.medioPago}:${r.evidencia}`} columns={[
        {header:'Fecha',cell:r=>r.fecha},{header:'Medio',cell:r=>r.medioPago ?? 'No registrado'},
        {header:'Ventas',cell:r=>r.ventas},{header:'Total comercial',cell:r=>mostrar(r.totalComercial)},
        {header:'Ajuste por redondeo',cell:r=>mostrar(r.ajusteRedondeo)},{header:'Monto cobrado',cell:r=>mostrar(r.montoCobrado)},
      ]}/>}
  </section>;
}
