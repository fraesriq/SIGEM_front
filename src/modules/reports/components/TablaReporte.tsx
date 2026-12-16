import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Alert,Button,Table} from 'react-bootstrap';
import {useAuth} from '../../auth/hooks/useAuth';
import {getErrorMessage} from '../../../services/api';
import {reportsService,type Fuente} from '../services/reports.service';

export default function TablaReporte({fuente,filtros}:{fuente:Fuente;filtros:Record<string,string>}) {
  const {user}=useAuth();
  const {data,error,isFetching}=useQuery({queryKey:['reporte',user?.id,fuente,filtros],
    queryFn:()=>reportsService.consultar(fuente,filtros)});
  const [descargando,setDescargando]=useState(false),[fallo,setFallo]=useState('');
  async function descargar() {
    setDescargando(true);setFallo('');
    try {await reportsService.descargar(fuente,filtros);}
    catch(e){setFallo(getErrorMessage(e));}
    finally {setDescargando(false);}
  }
  return <section aria-label="Vista previa del CSV" className="my-3">
    {error && <Alert variant="danger">{getErrorMessage(error)}</Alert>}
    {isFetching && <p role="status">Consultando registros…</p>}
    {data && !error && <>
      <p aria-live="polite">{data.filas.length ? `${data.filas.length} registros.` :
        'Sin registros para esta consulta. El CSV conserva sus encabezados.'}</p>
      <Button disabled={descargando || isFetching} onClick={descargar}>{descargando?'Descargando…':'Descargar CSV'}</Button>
      {fallo && <Alert variant="danger" className="mt-2">{fallo}</Alert>}
      {data.filas.length>0 && <Table responsive striped size="sm" className="mt-3"><caption>
        Vista previa: hasta 50 registros. La descarga incluye todos los resultados.</caption>
        <thead><tr>{data.columnas.map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead>
        <tbody>{data.filas.slice(0,50).map((fila,i)=><tr key={i}>{fila.map((v,j)=><td key={j}>{v??'—'}</td>)}</tr>)}</tbody>
      </Table>}
    </>}
  </section>;
}
