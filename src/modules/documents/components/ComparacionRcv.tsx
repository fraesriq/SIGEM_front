import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Alert, Button, Form} from 'react-bootstrap';
import DataTable from '../../../components/ui/DataTable';
import {getErrorMessage} from '../../../services/api';
import {documentsService} from '../services/documents.service';
import Reconciliation from './Reconciliation';
import {useAuth} from '../../auth/hooks/useAuth';
import {hoyChile} from '../../../utils/fechaChile';
import TablaReporte from '../../reports/components/TablaReporte';

const estados = {COINCIDE:'Coincide',DIFERENCIA_MONTO:'Diferencia de monto',SIN_XML:'Falta XML',SIN_RCV:'Falta en RCV',NO_COMPARABLE:'No comparable'};
export default function ComparacionRcv(){
  const [periodo,setPeriodo]=useState(()=>hoyChile().slice(0,7));
  const {can}=useAuth();
  const [historico,setHistorico]=useState(false);
  const {data,isFetching,error}=useQuery({queryKey:['comparacion-rcv',periodo],enabled:!!periodo,
    queryFn:()=>documentsService.comparacion(periodo)});
  return <>
    <p>Compara las facturas tipo 33 del perfil provisional con los XML del período. No modifica ninguno de los dos conjuntos.</p>
    <Form.Group controlId="mes-comparacion" className="mb-3" style={{maxWidth:220}}><Form.Label>Período a comparar</Form.Label>
      <Form.Control type="month" value={periodo} onChange={e=>setPeriodo(e.target.value)}/></Form.Group>
    {error && <Alert variant="danger">{getErrorMessage(error)}</Alert>}
    {data && <p aria-live="polite">Coincidencias: {data.resumen.coincidentes} · Diferencias: {data.resumen.diferencias} ·
      {' '}Falta XML: {data.resumen.sinXml} · Falta en RCV: {data.resumen.sinRcv} · No comparables: {data.resumen.noComparables}</p>}
    <DataTable data={data?.registros} loading={isFetching} rowKey={r=>`${r.libro}:${r.rutContraparte}:${r.tipo}:${r.folio}:${r.estado}`} columns={[
      {header:'Libro',cell:r=>r.libro},{header:'Tipo',cell:r=>r.tipo},{header:'Folio',cell:r=>r.folio},
      {header:'RUT contraparte',cell:r=>r.rutContraparte},{header:'Monto RCV',cell:r=>r.montoRcv??'—'},
      {header:'Monto XML',cell:r=>r.montoXml??'—'},{header:'Resultado',cell:r=>estados[r.estado]},
    ]}/>
    {periodo && can('reportes:crear') && can('documentos:ver') && <section className="mt-4">
      <h2 className="h5">Exportación tributaria del período</h2><p>Perfil provisional SIGEM: facturas tipo 33. No es un formato oficial del SII ni un libro contable.</p>
      <TablaReporte fuente="tributario" filtros={{periodo}}/>
    </section>}
    <Button className="mt-3" variant="outline-secondary" aria-expanded={historico} onClick={()=>setHistorico(!historico)}>
      {historico?'Ocultar estados históricos':'Consultar estados históricos'}</Button>
    {historico && <section className="mt-3"><h2 className="h5">Estados registrados anteriormente</h2><Reconciliation/></section>}
  </>;
}
