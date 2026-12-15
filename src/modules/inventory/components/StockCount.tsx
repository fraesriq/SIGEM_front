import { useState, type FormEvent } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { getErrorMessage } from '../../../services/api';
import { useToast } from '../../../context/ToastContext';
import { useAuth } from '../../auth/hooks/useAuth';
import { useConteo } from '../hooks/useInventory';
import { inventoryService } from '../services/inventory.service';
import type { ConteoLinea } from '../types/inventory.types';

export default function StockCount() {
  const { can } = useAuth();
  const conteo = useConteo();
  const qc = useQueryClient();
  const toast = useToast();
  // Preserve the selected snapshot even if a background query refreshes.
  const [base, setBase] = useState<ConteoLinea | null>(null);
  const [fisico, setFisico] = useState('');
  const [motivo, setMotivo] = useState('');
  const [codigo, setCodigo] = useState('');
  const [fecha, setFecha] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const diferencia = base && /^\d{1,9}(\.\d{1,3})?$/.test(fisico)
    ? (Math.round(Number(fisico) * 1000) - Math.round(base.cantidadSistema * 1000)) / 1000 : null;
  const requiereLote = !!base?.controlaVencimiento && diferencia !== null && diferencia > 0;
  const seleccionar = (p: ConteoLinea | null) => { setBase(p); setFisico(''); setMotivo(''); setCodigo(''); setFecha(''); };
  const confirmar = async (e: FormEvent) => {
    e.preventDefault();
    if (!base || !diferencia || ocupado) return;
    setOcupado(true); setError('');
    try {
      const { productoId, cantidadSistema, version } = base;
      const res = await inventoryService.ajustarConteo({ productoId, cantidadSistema, version, cantidadContada:Number(fisico), motivo:motivo.trim(),
        ...(requiereLote && { lote:{ codigo:codigo.trim(), vencimiento:fecha } }) });
      seleccionar(null); toast(`Ajuste registrado. Saldo: ${res.saldo}`);
      await Promise.all(['conteo','products','kardex','bitacora','dashboard'].map(k=>qc.invalidateQueries({queryKey:[k]})));
    } catch (ex) {
      if (axios.isAxiosError(ex) && ex.response?.status === 409) {
        seleccionar(null); await conteo.refetch();
      }
      setError(getErrorMessage(ex));
    } finally { setOcupado(false); }
  };
  return <Form onSubmit={confirmar} style={{ maxWidth: 640 }}>
    {(error || conteo.error) && <Alert variant="danger" role="alert">{error || getErrorMessage(conteo.error)}</Alert>}
    <fieldset disabled={ocupado}>
      <Form.Group controlId="ajuste-producto" className="mb-3"><Form.Label>Producto a contar</Form.Label>
        <Form.Select required value={base?.productoId ?? ''} disabled={conteo.isFetching}
          onChange={e=>{ setError(''); seleccionar(conteo.data?.find(p=>p.productoId===Number(e.target.value)) ?? null); }}>
          <option value="">Seleccionar producto</option>{conteo.data?.map(p=><option key={p.productoId} value={p.productoId} disabled={p.ajustable === false}>
            {p.producto}{p.ajustable === false ? ' · no ajustable: stock distribuido' : ''}
          </option>)}
        </Form.Select></Form.Group>
      {base && <><p>Stock consultado: <strong>{base.cantidadSistema}</strong></p>
        {can('inventario:editar') && <>
          <Form.Group controlId="ajuste-fisico" className="mb-3"><Form.Label>Cantidad física observada</Form.Label>
            <Form.Control type="number" required min="0" step=".001" max="999999999.999" value={fisico} onChange={e=>setFisico(e.target.value)}/></Form.Group>
          <p aria-live="polite">Diferencia: <strong>{diferencia === null ? '—' : `${diferencia > 0 ? '+' : ''}${diferencia}`}</strong></p>
          {requiereLote && <>
            <Form.Group controlId="ajuste-lote" className="mb-2"><Form.Label>Código de lote</Form.Label><Form.Control required value={codigo} onChange={e=>setCodigo(e.target.value)}/></Form.Group>
            <Form.Group controlId="ajuste-vence" className="mb-2"><Form.Label>Vencimiento del lote</Form.Label><Form.Control type="date" required value={fecha} onChange={e=>setFecha(e.target.value)}/></Form.Group></>}
          <Form.Group controlId="ajuste-motivo" className="mb-3"><Form.Label>Motivo del ajuste</Form.Label>
            <Form.Control required maxLength={200} value={motivo} onChange={e=>setMotivo(e.target.value)}/></Form.Group>
          <Button type="submit" disabled={!diferencia || !motivo.trim() || ocupado}>{ocupado ? 'Guardando…' : 'Confirmar ajuste'}</Button>
        </>}</>}
    </fieldset>
  </Form>;
}
