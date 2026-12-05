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
import { usePorPagar } from '../hooks/usePurchases';
import { purchasesService } from '../services/purchases.service';
import type { CuentaPorPagar } from '../types/purchases.types';

export default function PayablesTable() {
  const { can } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const { data, isLoading } = usePorPagar();
  const [sel, setSel] = useState<CuentaPorPagar | null>(null);
  const pagar = useMutation({
    mutationFn: (v: { id: number; monto: number; medioPago: string }) => purchasesService.registrarPago(v.id, { monto: v.monto, medioPago: v.medioPago }),
    onSuccess: () => { toast('Pago registrado'); setSel(null); qc.invalidateQueries({ queryKey: ['por-pagar'] }); },
    onError: (e) => toast(getErrorMessage(e), 'danger'),
  });
  return (
    <>
      <DataTable loading={isLoading} data={data} rowKey={(c) => c.id} columns={[
        { header: 'Proveedor', cell: (c) => c.proveedor },
        { header: 'Documento', cell: (c) => c.documento },
        { header: 'Vence', cell: (c) => formatDate(c.vence) },
        { header: 'Saldo', cell: (c) => formatCLP(c.saldo) },
        { header: 'Estado', cell: (c) => <StatusBadge value={c.estado} /> },
        { header: '', cell: (c) => can('compras:editar') && c.saldo > 0 ? <Button size="sm" onClick={() => setSel(c)}>Registrar pago</Button> : null },
      ]} />
      <PaymentModal show={!!sel} title={`Registrar pago · ${sel?.proveedor ?? ''}`} saldo={sel?.saldo ?? 0} loading={pagar.isPending}
        onHide={() => setSel(null)} onConfirm={(monto, medioPago) => sel && pagar.mutate({ id: sel.id, monto, medioPago })} />
    </>
  );
}
