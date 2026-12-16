import {useState} from 'react';
import { Alert, Button, Card, Form, Spinner } from 'react-bootstrap';
import {hoyChile} from '../../../utils/fechaChile';
import {getErrorMessage} from '../../../services/api';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import KpiCard from '../../../components/ui/KpiCard';
import PageHeader from '../../../components/ui/PageHeader';
import StatusBadge from '../../../components/ui/StatusBadge';
import { useAuth } from '../../auth/hooks/useAuth';
import { useAlerts } from '../../alerts/hooks/useAlerts';
import { useDashboard } from '../hooks/useDashboard';
import './dashboard.css';

// Las compras y las ventas históricas pueden tener centavos, aunque el cobro del POS sea entero.
const formato = new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',minimumFractionDigits:0,maximumFractionDigits:2});
const formatCLP = (n:number) => formato.format(n);

/** El mismo panel muestra widgets distintos según los permisos del rol. */
export default function DashboardPage() {
  const { user, can } = useAuth();
  const [periodo,setPeriodo]=useState(()=>hoyChile().slice(0,7));
  const { data: d, isFetching,error,refetch } = useDashboard(periodo);
  const {data:alerts=[],refetch:actualizarAlertas,error:errorAlertas,isFetching:cargandoAlertas}=useAlerts();

  const ventas = can('ventas:ver');
  const compras = can('compras:ver');
  const inventario = can('inventario:ver');
  const rcv = can('documentos:ver') && d && Number.isFinite(d.rcvTotal) && Number.isFinite(d.rcvConciliados);
  const semana = ventas ? d?.ventasSemana : undefined;
  const recientes = inventario ? alerts.filter(a => !a.leida).slice(0, 5) : [];
  const comparacion = ventas && d?.ventasAyer && Number.isFinite(d.ventasHoy)
    ? `${d.ventasHoy >= d.ventasAyer ? '+' : ''}${Math.round((d.ventasHoy - d.ventasAyer) / d.ventasAyer * 100)}% vs ayer`
    : undefined;
  return (
    <div className="executive-panel">
      <PageHeader title="Panel" subtitle={`${user?.nombre ? `Hola, ${user.nombre}. ` : ''}Resumen de tu actividad comercial.`} actions={
      <div className="exec-filter"><Form.Group controlId="panel-periodo">
        <Form.Label>Período comercial</Form.Label><Form.Control type="month" value={periodo} onChange={e=>setPeriodo(e.target.value)}/>
      </Form.Group><Button variant="outline-secondary" disabled={isFetching || !periodo} onClick={()=>{
        void refetch();if(can('inventario:ver')) void actualizarAlertas();
      }}><i aria-hidden="true" className="bi bi-arrow-clockwise me-1"/>Actualizar panel</Button></div>} />
      {!periodo && <Alert variant="warning">Selecciona un mes.</Alert>}
      {error && <Alert variant="danger">{getErrorMessage(error)}</Alert>}
      {isFetching && <Spinner animation="border" role="status"/>}
      {d && !error && <>
      <div className="exec-kpis">
        {ventas && Number.isFinite(d.ventasPeriodo) && <KpiCard label="Ventas del período" value={formatCLP(d.ventasPeriodo)} hint="Total comercial, no monto cobrado" icon="bi-receipt" variant="success" />}
        {compras && Number.isFinite(d.comprasPeriodo) && <KpiCard label="Compras del período" value={formatCLP(d.comprasPeriodo)} hint="Compras directas confirmadas" icon="bi-truck" />}
        {ventas && Number.isFinite(d.margenPeriodo) && <KpiCard label="Margen del período" value={formatCLP(d.margenPeriodo)} hint={`${Number.isFinite(d.margenPctPeriodo) ? `${d.margenPctPeriodo.toLocaleString('es-CL')}% sobre ventas netas. ` : ''}Solo líneas con costo registrado. No es utilidad neta.`} icon="bi-percent" variant="info" />}
        {compras && Number.isFinite(d.porPagar) && <KpiCard label="Por pagar" value={formatCLP(d.porPagar)} hint="Saldo vigente, independiente del mes" icon="bi-credit-card" variant="warning" />}
      </div>
      <div className="exec-analysis">
        {ventas && <Card><Card.Body>
          <div className="exec-kicker">Actividad comercial</div>
          <h2>Ventas de los últimos 7 días</h2>
          {Number.isFinite(d.ventasHoy) && <p className="exec-today">Ventas de hoy <strong>{formatCLP(d.ventasHoy)}</strong> {comparacion}</p>}
          {semana?.some(row => row.total !== 0) ? <>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={semana}>
                <XAxis dataKey="dia" tickLine={false} fontSize={12} /><YAxis hide />
                <Tooltip formatter={v => [formatCLP(Number(v)), 'Ventas']} />
                <Bar dataKey="total" fill="var(--teal)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <details><summary>Ver importes por día</summary>
              <dl className="exec-list">{semana.map(row => <div key={row.dia}><dt>{row.dia}</dt><dd>{formatCLP(row.total)}</dd></div>)}</dl>
            </details>
          </> : <div className="exec-empty"><i className="bi bi-bar-chart" aria-hidden="true"/>
            <strong>{semana?.length ? 'Sin montos de venta en estos días.' : 'Sin ventas informadas para estos días.'}</strong>
            <span>El gráfico muestra los totales comerciales diarios disponibles.</span>
          </div>}
        </Card.Body></Card>}
        {inventario && <Card><Card.Body>
          <div className="exec-kicker">Control operativo</div><h2>Estado del inventario</h2>
          <dl className="exec-list">
            {([['Bajo stock mínimo', d.bajoMinimo], ['Productos en sobrestock', d.sobrestock],
               ['Lotes próximos a vencer', d.lotesProximos], ['Lotes vencidos', d.lotesVencidos]] as const)
              .map(([label, value]) => Number.isFinite(value) && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <h3>Alertas recientes</h3>
          {recientes.map(a => <div key={a.id} className="d-flex gap-2 align-items-start mb-2"><StatusBadge value={a.tipo} /><span>{a.mensaje}</span></div>)}
          {errorAlertas && <Alert variant="danger">{getErrorMessage(errorAlertas)}</Alert>}
          {!errorAlertas && !recientes.length && <p className="text-muted mb-0">{cargandoAlertas ? 'Consultando alertas…' : 'Sin alertas vigentes.'}</p>}
        </Card.Body></Card>}
      </div>
      {rcv && <Card className="exec-rcv"><Card.Body>
        <div><div className="exec-kicker">Documentos tributarios</div><h2>RCV conciliado</h2></div>
        <strong>{d.rcvConciliados} de {d.rcvTotal}</strong>
        {d.periodoRcv && <small>Período {d.periodoRcv}</small>}
      </Card.Body></Card>}
      </>}
    </div>
  );
}
