import { Button } from 'react-bootstrap';
import DataTable from '../../../components/ui/DataTable';
import StatusBadge from '../../../components/ui/StatusBadge';
import { formatCLP } from '../../../utils/formatCLP';
import { formatDate } from '../../../utils/formatDate';
import { usePorCobrar } from '../hooks/useSales';
import { downloadSaleReceipt } from '../../../utils/pdf/saleReceiptPdf';

export default function ReceivablesTable() {
  const { data, isLoading } = usePorCobrar();
  return (
    <>
    <DataTable loading={isLoading} data={data} rowKey={(c) => c.id} columns={[
      { header: 'Cliente', cell: (c) => c.cliente },
      { header: 'Venta', cell: (c) => c.venta },
      { header: 'Vence', cell: (c) => formatDate(c.vence) },
      { header: 'Saldo', cell: (c) => formatCLP(c.saldo) },
      { header: 'Estado', cell: (c) => <StatusBadge value={c.vencida ? 'VENCIDA' : c.estado} /> },
      { header: '', cell: (c) => <>
        {c.lineas && <Button size="sm" variant="outline-danger" className="me-2" onClick={() => downloadSaleReceipt({ numero: c.venta, cliente: c.cliente, rut: c.rut, lineas: c.lineas! })}><i className="bi bi-file-earmark-pdf me-1" />PDF</Button>}
      </> },
    ]} />
    </>
  );
}
