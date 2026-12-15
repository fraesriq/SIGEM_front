import { Alert, Button, Card, Spinner } from 'react-bootstrap';
import PageHeader from '../../../components/ui/PageHeader';
import StatusBadge from '../../../components/ui/StatusBadge';
import { getErrorMessage } from '../../../services/api';
import { useAlerts } from '../hooks/useAlerts';

export default function AlertsPage() {
  const { data: alerts = [], isLoading,isFetching,error,refetch } = useAlerts();
  const pendientes = alerts.filter((a) => !a.leida);
  return (
    <>
      <PageHeader title="Alertas" subtitle="Existencias bajo el mínimo y lotes con saldo próximos a vencer o vencidos" />
      <Button variant="outline-secondary" className="mb-3" disabled={isFetching} onClick={()=>refetch()}>Actualizar alertas</Button>
      {error && <Alert variant="danger">{getErrorMessage(error)}</Alert>}
      <Card className="shadow-sm"><Card.Body>
        {pendientes.map((a) => (
          <div key={a.id} className="d-flex gap-2 align-items-center py-2 border-bottom">
            <StatusBadge value={a.tipo} /><span>{a.mensaje}</span>
          </div>
        ))}
        {isLoading && <Spinner animation="border" role="status"/>}
        {!isLoading && !error && !pendientes.length && <p className="text-muted mb-0">No hay alertas de inventario vigentes.</p>}
      </Card.Body></Card>
    </>
  );
}
