import { Button } from 'react-bootstrap';
import DataTable from '../../../components/ui/DataTable';
import StatusBadge from '../../../components/ui/StatusBadge';
import { formatCLP } from '../../../utils/formatCLP';
import { formatDate } from '../../../utils/formatDate';
import { useCotizaciones } from '../hooks/useSales';
import { downloadQuotePdf } from '../../../utils/pdf/quotePdf';

export default function QuotesTable() {
  const { data, isLoading } = useCotizaciones();
  return (
    <DataTable loading={isLoading} data={data} rowKey={(c) => c.id} columns={[
      { header: 'N°', cell: (c) => c.numero },
      { header: 'Cliente', cell: (c) => c.cliente },
      { header: 'Vigencia', cell: (c) => formatDate(c.vigenciaHasta) },
      { header: 'Total', cell: (c) => formatCLP(c.total) },
      { header: 'Estado', cell: (c) => <StatusBadge value={c.estado} /> },
      { header: '', cell: (c) => <>
        <Button size="sm" variant="outline-danger" className="me-2" onClick={() => downloadQuotePdf(c)}><i className="bi bi-file-earmark-pdf me-1" />PDF</Button>
      </> },
    ]} />
  );
}
