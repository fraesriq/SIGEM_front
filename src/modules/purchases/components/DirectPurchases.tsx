import { useState, type FormEvent } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import DataTable from '../../../components/ui/DataTable';
import { useToast } from '../../../context/ToastContext';
import { getErrorMessage } from '../../../services/api';
import { useAuth } from '../../auth/hooks/useAuth';
import { useProducts } from '../../inventory/hooks/useInventory';
import { purchasesService } from '../services/purchases.service';
import { totalesCompra } from '../totales';
import type { CondicionPago, NuevaCompra } from '../types/purchases.types';

const moneda = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 2 });
const lineaVacia = () => ({ productoId: '', cantidad: '', costo: '', codigo: '', vencimiento: '' });
type Fila = ReturnType<typeof lineaVacia>;

function FormularioCompra() {
  const { user } = useAuth();
  const key = `compra-enviada:${user?.id}:${user?.empresa}`;
  const [enviada, setEnviada] = useState<NuevaCompra | null>(() => {
    const saved = sessionStorage.getItem(key);
    try { return saved ? JSON.parse(saved) : null; } catch { return null; }
  });
  const [proveedor, setProveedor] = useState('');
  const [pago, setPago] = useState<CondicionPago>('PAGADA');
  const [filas, setFilas] = useState<Fila[]>([lineaVacia()]);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const proveedores = useQuery({ queryKey: ['proveedores'], queryFn: purchasesService.getProveedores });
  const productos = useProducts();
  const qc = useQueryClient();
  const toast = useToast();
  const cambiar = (i: number, changes: Partial<Fila>) => setFilas(all => all.map((f, pos) => i === pos ? { ...f, ...changes } : f));
  const lineas = filas.map(f => ({
    productoId: Number(f.productoId), cantidad: Number(f.cantidad), costoUnitario: Number(f.costo),
    ...(productos.data?.find(p => p.id === Number(f.productoId))?.controlaVencimiento
      && { lote: { codigo: f.codigo.trim(), vencimiento: f.vencimiento } }),
  }));
  const importesValidos = filas.every(f => /^\d{1,9}(\.\d{1,3})?$/.test(f.cantidad) && Number(f.cantidad) > 0 &&
    /^\d{1,12}(\.\d{1,2})?$/.test(f.costo));
  const totales = enviada ? totalesCompra(enviada.lineas) : importesValidos ? totalesCompra(lineas) : null;
  const enviar = async (event: FormEvent) => {
    event.preventDefault();
    if (ocupado) return;
    if (!enviada && (!importesValidos || !totales || totales.total > 999999999999.99 ||
        new Set(lineas.map(l => l.productoId)).size !== lineas.length)) {
      setError('Revisa cantidades, costos y productos repetidos.'); return;
    }
    setOcupado(true); setError('');
    try {
      const body = enviada ?? { confirmacionId: crypto.randomUUID(), proveedorId: Number(proveedor), condicionPago: pago, lineas };
      sessionStorage.setItem(key, JSON.stringify(body)); setEnviada(body);
      const result = await purchasesService.confirmarCompra(body);
      sessionStorage.removeItem(key); setEnviada(null); setProveedor(''); setFilas([lineaVacia()]);
      toast(`Compra ${result.numero} registrada: ${moneda.format(result.total)}`);
      await Promise.all(['compras', 'products', 'conteo', 'kardex', 'por-pagar', 'ordenes', 'bitacora', 'dashboard', 'alerts'].map(k => qc.invalidateQueries({ queryKey: [k] })));
    } catch (e) {
      if (axios.isAxiosError(e) && e.response && e.response.status >= 400 && e.response.status < 500) {
        sessionStorage.removeItem(key); setEnviada(null);
      }
      setError(getErrorMessage(e));
    } finally { setOcupado(false); }
  };
  return <Form onSubmit={enviar} className="mb-4">
    {error && <Alert variant="danger" role="alert">{error}</Alert>}
    {enviada ? <Alert variant="info">Confirmación enviada. Puedes consultar el historial o reintentar la misma compra sin duplicar el ingreso.</Alert> :
    <fieldset disabled={ocupado}>
      <div className="row g-3 mb-3">
        <Form.Group controlId="compra-proveedor" className="col-md-6"><Form.Label>Proveedor</Form.Label>
          <Form.Select required value={proveedor} onChange={e => setProveedor(e.target.value)}><option value="">Seleccionar proveedor</option>
            {proveedores.data?.map(p => <option key={p.id} value={p.id}>{p.razonSocial}</option>)}</Form.Select></Form.Group>
        <Form.Group controlId="compra-pago" className="col-md-4"><Form.Label>Condición de pago</Form.Label>
          <Form.Select value={pago} onChange={e => setPago(e.target.value as CondicionPago)}><option value="PAGADA">Pagada</option><option value="PENDIENTE">Pendiente</option></Form.Select></Form.Group>
      </div>
      {filas.map((f, i) => <fieldset key={i} className="border rounded p-3 mb-2">
        <legend className="fs-6">Producto {i + 1}</legend><div className="row g-2">
          <Form.Group controlId={`compra-producto-${i}`} className="col-md-5"><Form.Label>Producto</Form.Label>
            <Form.Select required value={f.productoId} onChange={e => cambiar(i, {productoId:e.target.value, codigo:'', vencimiento:''})}>
              <option value="">Seleccionar producto</option>
              {productos.data?.filter(p => p.activo).map(p => <option key={p.id} value={p.id}>{p.codigo} · {p.nombre}</option>)}</Form.Select></Form.Group>
          <Form.Group controlId={`compra-cantidad-${i}`} className="col-md-3"><Form.Label>Cantidad recibida</Form.Label>
            <Form.Control type="number" required min=".001" max="999999999.999" step=".001" value={f.cantidad} onChange={e=>cambiar(i,{cantidad:e.target.value})}/></Form.Group>
          <Form.Group controlId={`compra-costo-${i}`} className="col-md-3"><Form.Label>Costo unitario neto</Form.Label>
            <Form.Control type="number" required min="0" max="999999999999.99" step=".01" value={f.costo} onChange={e=>cambiar(i,{costo:e.target.value})}/></Form.Group>
          {lineas[i].lote && <>
            <Form.Group controlId={`compra-lote-${i}`} className="col-md-5"><Form.Label>Código de lote</Form.Label>
              <Form.Control required value={f.codigo} onChange={e=>cambiar(i,{codigo:e.target.value})}/></Form.Group>
            <Form.Group controlId={`compra-vence-${i}`} className="col-md-3"><Form.Label>Vencimiento del lote</Form.Label>
              <Form.Control required type="date" value={f.vencimiento} onChange={e=>cambiar(i,{vencimiento:e.target.value})}/></Form.Group></>}
        </div>{filas.length > 1 && <Button variant="link" onClick={()=>setFilas(filas.filter((_, n)=>i!==n))}>Quitar línea</Button>}
      </fieldset>)}
      <Button variant="outline-secondary" onClick={()=>setFilas([...filas,lineaVacia()])}>Agregar otro producto</Button>
    </fieldset>}
    {(proveedores.error || productos.error) && <Alert variant="danger">{getErrorMessage(proveedores.error || productos.error)}</Alert>}
    <p className="my-3" aria-live="polite">Neto: {totales ? moneda.format(totales.neto) : '—'} · IVA (19 %): {totales ? moneda.format(totales.iva) : '—'} · <strong>Total: {totales ? moneda.format(totales.total) : '—'}</strong></p>
    <Button type="submit" disabled={ocupado}>{ocupado ? 'Confirmando…' : enviada ? 'Reintentar confirmación' : 'Confirmar compra recibida'}</Button>
  </Form>;
}

export default function DirectPurchases() {
  const { can } = useAuth();
  const { data, error, isLoading } = useQuery({ queryKey:['compras'], queryFn:purchasesService.getCompras });
  return <>{can('compras:crear') && can('inventario:ver') && <FormularioCompra/>}<h2 className="h5">Compras registradas</h2>
    {error && <Alert variant="danger">{getErrorMessage(error)}</Alert>}
    <DataTable data={data} loading={isLoading} rowKey={c=>c.id} columns={[
      {header:'N°',cell:c=>c.numero},{header:'Fecha',cell:c=>c.fecha},{header:'Proveedor',cell:c=>c.proveedor},
      {header:'Detalle',cell:c=>c.lineas.map(l=><div key={l.productoId}>{l.producto}: {l.cantidad} × {moneda.format(l.costoUnitario)}</div>)},
      {header:'Pago',cell:c=>c.condicionPago},{header:'Total',cell:c=>moneda.format(c.total)},
    ]}/></>;
}
