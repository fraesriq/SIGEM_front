import { Alert, Button, Card, Spinner } from 'react-bootstrap';
import PageHeader from '../../../components/ui/PageHeader';
import EmptyState from '../../../components/ui/EmptyState';
import StatusBadge from '../../../components/ui/StatusBadge';
import { getErrorMessage } from '../../../services/api';
import { useAlerts } from '../hooks/useAlerts';

export default function AlertsPage() {
  const { data: alerts = [], isLoading,isFetching,error,refetch } = useAlerts();
  const pendientes = alerts.filter((a) => !a.leida);
  return (
    <>
      <PageHeader title="Alertas" subtitle="Existencias bajo el mínimo y lotes con saldo próximos a vencer o vencidos"
        actions={<Button variant="outline-secondary" disabled={isFetching} onClick={()=>refetch()}><i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />Actualizar alertas</Button>} />
      {error && <Alert variant="danger">{getErrorMessage(error)}</Alert>}
      <Card className="shadow-sm"><Card.Body>
        {pendientes.map((a) => (
          <div key={a.id} className="d-flex gap-2 align-items-center py-2 border-bottom">
            <StatusBadge value={a.tipo} /><span>{a.mensaje}</span>
          </div>
        ))}
        {isLoading && <Spinner animation="border" role="status"/>}
        {!isLoading && !error && !pendientes.length && <EmptyState icon="bi-bell" title="No hay alertas de inventario vigentes." description="Aquí se muestran los avisos de existencias y vencimientos." />}
      </Card.Body></Card>
    </>
  );
}
