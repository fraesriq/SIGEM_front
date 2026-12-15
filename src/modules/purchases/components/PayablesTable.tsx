import DataTable from '../../../components/ui/DataTable';
import StatusBadge from '../../../components/ui/StatusBadge';
import { useState } from 'react';
import { Alert, Button, Form, Modal } from 'react-bootstrap';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getErrorMessage } from '../../../services/api';
import { purchasesService } from '../services/purchases.service';
import { useAuth } from '../../auth/hooks/useAuth';
import { useToast } from '../../../context/ToastContext';
import type { CuentaPorPagar } from '../types/purchases.types';
import { formatDate } from '../../../utils/formatDate';
import { usePorPagar } from '../hooks/usePurchases';

export default function PayablesTable() {
  const { data=[], isLoading,error } = usePorPagar();
  const {can}=useAuth(), qc=useQueryClient(), toast=useToast();
  const [elegida,setElegida]=useState<CuentaPorPagar|null>(null);
  const [proveedor,setProveedor]=useState(''),[medio,setMedio]=useState('');
  const proveedores=new Map(data.map(c=>[c.proveedorId,c.proveedor]));
  const moneda=(n:number)=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:2}).format(n);
  const pago=useMutation({mutationFn:({id,medio}:{id:number;medio:string})=>purchasesService.liquidar(id,medio),
    onSuccess:async()=>{setElegida(null);toast(elegida?.sinImporte?'Obligación cerrada sin pago.':'Obligación pagada.');await Promise.all(['por-pagar','compras','bitacora','dashboard'].map(k=>qc.invalidateQueries({queryKey:[k]})));}});
  return (
    <>
      <Form.Group controlId="filtro-proveedor" className="mb-3" style={{maxWidth:380}}><Form.Label>Filtrar por proveedor</Form.Label>
        <Form.Select value={proveedor} onChange={e=>setProveedor(e.target.value)}><option value="">Todos los proveedores</option>
          {Array.from(proveedores,([id,nombre])=><option key={id} value={id}>{nombre}</option>)}</Form.Select></Form.Group>
      {error && <Alert variant="danger">{getErrorMessage(error)}</Alert>}
      <DataTable loading={isLoading} data={data.filter(c=>!proveedor || String(c.proveedorId)===proveedor)} rowKey={(c) => c.id} columns={[
        { header: 'Proveedor', cell: (c) => c.proveedor },
        { header: 'Documento', cell: (c) => c.documento },
        { header: 'Vence', cell: (c) => formatDate(c.vence) },
        { header: 'Saldo', cell: (c) => moneda(c.saldo) },
        { header: 'Estado', cell: (c) => <StatusBadge value={c.estado} /> },
        { header: 'Pago registrado', cell: c=>c.pagadaEnOrigen?'Pagada al registrar la compra':
          c.cierreSinImporte?`Cerrada sin pago · ${formatDate(c.cierreSinImporte.fecha)} · ${c.cierreSinImporte.responsable??'—'}`:
          c.fechaPago?`${formatDate(c.fechaPago)} · ${c.responsable??'—'}`:'—' },
        { header: 'Acción', cell: c=>can('compras:editar') && c.estado==='PENDIENTE' && (Number(c.saldo)>0 || c.sinImporte)
          ? <Button size="sm" onClick={()=>{pago.reset();setElegida(c);setMedio('');}}>{c.sinImporte?'Cerrar sin pago':'Pagar saldo'}</Button>:'—' },
      ]} />
      <Modal show={!!elegida} onHide={()=>!pago.isPending && setElegida(null)} aria-labelledby="pago-titulo">
        <Modal.Header closeButton={!pago.isPending}><Modal.Title id="pago-titulo">{elegida?.sinImporte?'Cerrar obligación sin importe':'Confirmar pago completo'}</Modal.Title></Modal.Header>
        <Modal.Body>{elegida && <p>{elegida.proveedor} · {elegida.documento}<br/>Se liquidará el saldo de <strong>{moneda(elegida.saldo)}</strong>.</p>}
          {elegida?.sinImporte?<p>No se registrará un pago. Se guardarán la fecha y el responsable del cierre.</p>:<Form.Group controlId="medio-pago-proveedor"><Form.Label>Medio de pago</Form.Label>
            <Form.Select value={medio} disabled={pago.isPending} onChange={e=>setMedio(e.target.value)}><option value="">Seleccionar medio</option>
              {['EFECTIVO','TRANSFERENCIA','CHEQUE','TARJETA','OTRO'].map(k=><option key={k}>{k}</option>)}</Form.Select></Form.Group>}
          {pago.error && <Alert variant="danger">{getErrorMessage(pago.error)}</Alert>}</Modal.Body>
        <Modal.Footer><Button variant="secondary" disabled={pago.isPending} onClick={()=>setElegida(null)}>Cancelar</Button>
          <Button disabled={(!medio && !elegida?.sinImporte) || pago.isPending} onClick={()=>elegida && pago.mutate({id:elegida.id,medio})}>
            {pago.isPending?'Registrando…':elegida?.sinImporte?'Confirmar cierre':'Confirmar pago'}</Button></Modal.Footer>
      </Modal>
    </>
  );
}
