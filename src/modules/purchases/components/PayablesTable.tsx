import DataTable from '../../../components/ui/DataTable';
import StatusBadge from '../../../components/ui/StatusBadge';
import { formatCLP } from '../../../utils/formatCLP';
import { formatDate } from '../../../utils/formatDate';
import { usePorPagar } from '../hooks/usePurchases';

export default function PayablesTable() {
  const { data, isLoading } = usePorPagar();
  return (
    <>
      <DataTable loading={isLoading} data={data} rowKey={(c) => c.id} columns={[
        { header: 'Proveedor', cell: (c) => c.proveedor },
        { header: 'Documento', cell: (c) => c.documento },
        { header: 'Vence', cell: (c) => formatDate(c.vence) },
        { header: 'Saldo', cell: (c) => formatCLP(c.saldo) },
        { header: 'Estado', cell: (c) => <StatusBadge value={c.estado} /> },
      ]} />
    </>
  );
}
