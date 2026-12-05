import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import DataTable from '../../../components/ui/DataTable';
import PaymentModal from '../../../components/ui/PaymentModal';
import StatusBadge from '../../../components/ui/StatusBadge';
import { useToast } from '../../../context/ToastContext';
import { getErrorMessage } from '../../../services/api';
import { formatCLP } from '../../../utils/formatCLP';
import { formatDate } from '../../../utils/formatDate';
import { useAuth } from '../../auth/hooks/useAuth';
import { usePorCobrar } from '../hooks/useSales';
import { salesService } from '../services/sales.service';
import { downloadSaleReceipt } from '../../../utils/pdf/saleReceiptPdf';
import type { CuentaPorCobrar } from '../types/sales.types';

export default function ReceivablesTable() {
  const { can } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const { data, isLoading } = usePorCobrar();
  const [sel, setSel] = useState<CuentaPorCobrar | null>(null);
  const cobrar = useMutation({
    mutationFn: (v: { id: number; monto: number; medioPago: string }) => salesService.registrarCobro(v.id, { monto: v.monto, medioPago: v.medioPago }),
    onSuccess: () => { toast('Cobro registrado'); setSel(null); qc.invalidateQueries({ queryKey: ['por-cobrar'] }); },
    onError: (e) => toast(getErrorMessage(e), 'danger'),
  });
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
        {can('ventas:editar') && c.saldo > 0 && <Button size="sm" onClick={() => setSel(c)}>Registrar cobro</Button>}
      </> },
    ]} />
    <PaymentModal show={!!sel} title={`Registrar cobro · ${sel?.cliente ?? ''}`} saldo={sel?.saldo ?? 0} loading={cobrar.isPending}
      onHide={() => setSel(null)} onConfirm={(monto, medioPago) => sel && cobrar.mutate({ id: sel.id, monto, medioPago })} />
    </>
  );
}
