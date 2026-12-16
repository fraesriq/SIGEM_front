import { useState } from 'react';
import { Alert, Button, Card, Form, Tab, Tabs } from 'react-bootstrap';
import PageHeader from '../../../components/ui/PageHeader';
import { useAuth } from '../../auth/hooks/useAuth';
import TablaReporte from '../components/TablaReporte';
import {hoyChile} from '../../../utils/fechaChile';
import ResumenCobros from '../components/ResumenCobros';
import QuotesTable from '../../sales/components/QuotesTable';
import ReceivablesTable from '../../sales/components/ReceivablesTable';

const fuentes=['ventas','compras','inventario'] as const;

export default function ReportsPage() {
  const { can } = useAuth();
  const disponibles=fuentes.filter(id=>can(`${id}:ver`));
  const [seleccion,setSeleccion]=useState<string>('');
  const fuente=disponibles.find(id=>id===seleccion)??disponibles[0];
  const [desde,setDesde]=useState(hoyChile),[hasta,setHasta]=useState(hoyChile);
  const actual=fuente==='inventario';
  const [archivo, setArchivo] = useState(false);
  return (
    <>
      <PageHeader title="Reportes exportables" subtitle="Solo ves los reportes de tu área" />
      {fuente ? <Card className="shadow-sm mb-4"><Card.Body>
        <div className="d-flex flex-wrap gap-3"><Form.Group controlId="reporte-fuente"><Form.Label>Reporte</Form.Label>
          <Form.Select value={fuente} onChange={e=>setSeleccion(e.target.value)}>{disponibles.map(id=><option key={id} value={id}>{id==='ventas'?'Ventas':id==='compras'?'Compras':'Inventario actual'}</option>)}</Form.Select></Form.Group>
          {!actual && <><Form.Group controlId="reporte-desde"><Form.Label>Desde</Form.Label><Form.Control type="date" value={desde} onChange={e=>setDesde(e.target.value)}/></Form.Group>
          <Form.Group controlId="reporte-hasta"><Form.Label>Hasta</Form.Label><Form.Control type="date" min={desde} value={hasta} onChange={e=>setHasta(e.target.value)}/></Form.Group></>}
        </div>
        <p className="text-muted mt-3">{actual?'Existencias vigentes por producto y unidad de medida.':'Movimientos del rango seleccionado, con ambas fechas incluidas.'}</p>
        {actual || (desde && hasta && desde<=hasta) ? <TablaReporte key={fuente} fuente={fuente} filtros={actual?{}:{desde,hasta}}/>:<Alert variant="warning">Indica un rango de fechas válido.</Alert>}
      </Card.Body></Card>:<p>No tienes reportes operativos habilitados.</p>}
      {can('ventas:ver') && <ResumenCobros />}
      {can('ventas:ver') && <div className="mt-4">
        <Button variant="outline-secondary" aria-expanded={archivo} onClick={()=>setArchivo(!archivo)}>Archivo comercial de solo lectura</Button>
        {archivo && <Tabs defaultActiveKey="cotizaciones" mountOnEnter className="my-3">
          <Tab eventKey="cotizaciones" title="Cotizaciones históricas"><QuotesTable /></Tab>
          <Tab eventKey="cartera" title="Cuentas por cobrar históricas"><ReceivablesTable /></Tab>
        </Tabs>}
      </div>}
    </>
  );
}
