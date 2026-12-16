import {useState} from 'react';
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap';
import {hoyChile} from '../../../utils/fechaChile';
import {getErrorMessage} from '../../../services/api';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import KpiCard from '../../../components/ui/KpiCard';
import PageHeader from '../../../components/ui/PageHeader';
import StatusBadge from '../../../components/ui/StatusBadge';
import { useAuth } from '../../auth/hooks/useAuth';
import { useAlerts } from '../../alerts/hooks/useAlerts';
import { useDashboard } from '../hooks/useDashboard';

// Las compras y las ventas históricas pueden tener centavos, aunque el cobro del POS sea entero.
const formato = new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',minimumFractionDigits:0,maximumFractionDigits:2});
const formatCLP = (n:number) => formato.format(n);

/** El mismo panel muestra widgets distintos según los permisos del rol. */
export default function DashboardPage() {
  const { user, can } = useAuth();
  const [periodo,setPeriodo]=useState(()=>hoyChile().slice(0,7));
  const { data: d, isFetching,error,refetch } = useDashboard(periodo);
  const {data:alerts=[],refetch:actualizarAlertas,error:errorAlertas}=useAlerts();

  const col = (node: React.ReactNode, key: string) => <Col sm={6} xl={3} key={key}>{node}</Col>;
  return (
    <>
      <PageHeader title="Panel" subtitle={`Resumen para el rol ${user?.rolNombre}`} />
      <div className="d-flex align-items-end gap-3 mb-3"><Form.Group controlId="panel-periodo">
        <Form.Label>Período comercial</Form.Label><Form.Control type="month" value={periodo} onChange={e=>setPeriodo(e.target.value)}/>
      </Form.Group><Button variant="outline-secondary" disabled={isFetching || !periodo} onClick={()=>{
        void refetch();if(can('inventario:ver')) void actualizarAlertas();
      }}>Actualizar panel</Button></div>
      {!periodo && <Alert variant="warning">Selecciona un mes.</Alert>}
      {error && <Alert variant="danger">{getErrorMessage(error)}</Alert>}
      {isFetching && <Spinner animation="border" role="status"/>}
      {d && !error && <>
      <Row className="g-3 mb-3">
        {can('ventas:ver') && d.ventasHoy!==undefined && [
          col(<KpiCard label="Ventas de hoy · total comercial" value={formatCLP(d.ventasHoy)} hint={d.ventasAyer ? `${d.ventasHoy >= d.ventasAyer ? '+' : ''}${Math.round(((d.ventasHoy - d.ventasAyer) / d.ventasAyer) * 100)}% vs ayer` : undefined} icon="bi-cash-coin" variant="success" />, 'v'),
          col(<KpiCard label="Ventas del período" value={formatCLP(d.ventasPeriodo)} hint="Total comercial, no monto cobrado" icon="bi-receipt" />, 'vp'),
          col(<KpiCard label="Margen del período" value={formatCLP(d.margenPeriodo)} hint={`${d.margenPctPeriodo.toLocaleString('es-CL')}% sobre ventas netas de las líneas con costo registrado. No es utilidad neta.`} icon="bi-percent" />, 'm'),
        ]}
        {can('compras:ver') && d.porPagar!==undefined && [
          col(<KpiCard label="Compras del período" value={formatCLP(d.comprasPeriodo)} hint="Compras directas confirmadas" icon="bi-truck" />, 'co'),
          col(<KpiCard label="Por pagar" value={formatCLP(d.porPagar)} hint="Saldo vigente, independiente del mes" icon="bi-credit-card" variant="warning" />, 'p'),
        ]}
        {can('inventario:ver') && d.bajoMinimo!==undefined && [
          col(<KpiCard label="Bajo stock mínimo" value={`${d.bajoMinimo} productos`} hint={`${d.sobrestock} en sobrestock`} icon="bi-exclamation-triangle" variant="danger" />, 'i'),
          col(<KpiCard label="Lotes próximos a vencer" value={String(d.lotesProximos)} hint="Desde hoy, según el plazo del negocio" icon="bi-calendar" />, 'lp'),
          col(<KpiCard label="Lotes vencidos" value={String(d.lotesVencidos)} hint="Solo lotes con existencias" icon="bi-calendar-x" />, 'lv')]}
        {can('documentos:ver') && d.rcvTotal!==undefined && col(<KpiCard label="RCV conciliado" value={`${d.rcvConciliados} de ${d.rcvTotal}`} hint={d.periodoRcv ? `período ${d.periodoRcv}` : undefined} icon="bi-patch-check" variant="success" />, 'r')}
      </Row>
      <Row className="g-3">
        {can('ventas:ver') && d.ventasSemana && (
          <Col lg={7}>
            <Card className="shadow-sm h-100"><Card.Body>
              <Card.Title className="h6">Ventas de los últimos 7 días</Card.Title>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={d.ventasSemana}>
                  <XAxis dataKey="dia" /><YAxis hide />
                  <Tooltip formatter={(v) => formatCLP(Number(v))} />
                  <Bar dataKey="total" fill="#0d6efd" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body></Card>
          </Col>
        )}
        {can('inventario:ver') && d.bajoMinimo!==undefined && <Col lg={can('ventas:ver') ? 5 : 12}>
          <Card className="shadow-sm h-100"><Card.Body>
            <Card.Title className="h6">Alertas recientes</Card.Title>
            {alerts.filter((a) => !a.leida).slice(0, 5).map((a) => (
              <div key={a.id} className="d-flex gap-2 align-items-start mb-2"><StatusBadge value={a.tipo} /><span>{a.mensaje}</span></div>
            ))}
            {errorAlertas && <Alert variant="danger">{getErrorMessage(errorAlertas)}</Alert>}
            {!errorAlertas && !alerts.some((a) => !a.leida) && <p className="text-muted mb-0">Sin alertas vigentes.</p>}
          </Card.Body></Card>
        </Col>}
      </Row></>}
    </>
  );
}
