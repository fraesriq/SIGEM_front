import { useRef, useState, type KeyboardEvent } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import DataTable from '../../../components/ui/DataTable';
import { useToast } from '../../../context/ToastContext';
import { useDebounce } from '../../../hooks/useDebounce';
import { getErrorMessage } from '../../../services/api';
import { formatCLP } from '../../../utils/formatCLP';
import { useProducts } from '../../inventory/hooks/useInventory'; // dependencia entre módulos: solo lectura
import type { Producto } from '../../inventory/types/inventory.types';
import { salesService } from '../services/sales.service';
import { cantidadAlPulsar } from '../cantidades';
import type { MedioPago, NuevaVenta } from '../types/sales.types';
import './pos.css';

const MEDIOS: { id: MedioPago; label: string; icon: string }[] = [
  { id: 'EFECTIVO', label: 'Efectivo', icon: 'bi-cash-coin' },
  { id: 'TARJETA', label: 'Tarjeta', icon: 'bi-credit-card' },
  { id: 'TRANSFERENCIA', label: 'Transferencia', icon: 'bi-bank' },
];
const BILLETES = [5000, 10000, 20000];
const precioCLP = new Intl.NumberFormat('es-CL', {style:'currency',currency:'CLP',maximumFractionDigits:2});

/**
 * Venta rápida:
 * - Izquierda: catálogo. El campo de arriba es el del lector (USB = teclado + Enter).
 * - Derecha: venta actual, medio de pago, vuelto y cobro.
 * - Enter con el campo vacío cobra la venta.
 */
export default function PosForm() {
  const toast = useToast();
  const qc = useQueryClient();
  const scanRef = useRef<HTMLInputElement>(null);
  const { data: productos = [], isLoading } = useProducts();

  const [q, setQ] = useState('');
  const dq = useDebounce(q, 200).toLowerCase();
  const [cart, setCart] = useState<Record<number, string>>({});
  const [medio, setMedio] = useState<MedioPago>('EFECTIVO');
  const [paid, setPaid] = useState('');
  const [folio, setFolio] = useState('');

  const lista = productos.filter((p) => `${p.nombre}${p.codigo}${p.codigoBarras ?? ''}`.toLowerCase().includes(dq));
  const lineas = Object.entries(cart)
    .map(([id, value]) => ({ p: productos.find((x) => x.id === Number(id)), qty:Number(value) }))
    .filter((l): l is { p: Producto; qty: number } => !!l.p);
  const items = lineas.map(l=>({productoId:l.p.id,cantidad:l.qty}));
  const cantidadesValidas = lineas.length > 0 && lineas.length === Object.keys(cart).length &&
    lineas.every(l=>/^\d+(\.\d{1,3})?$/.test(cart[l.p.id]) && l.qty > 0 && l.qty <= l.p.stock && l.qty <= 100000);
  const calculo = useQuery({queryKey:['pos-calculo',medio,items],enabled:cantidadesValidas,retry:false,
    queryFn:()=>salesService.calcular({medioPago:medio,lineas:items})});
  const importes = cantidadesValidas && !calculo.isFetching && !calculo.isError ? calculo.data : undefined;
  const unidades = lineas.reduce((s, l) => s + l.qty, 0);
  const recibido = Number(paid);
  const efectivoValido = /^\d+$/.test(paid) && Number.isSafeInteger(recibido) && !!importes && recibido >= importes.montoCobrado;

  const add = (p: Producto, d = 1) => {
    const n = cantidadAlPulsar(cart[p.id] ?? '', d, p.stock);
    if (n === null) return toast(`Stock insuficiente de ${p.nombre} (${p.stock})`, 'warning');
    setCart((c) => {
      const { [p.id]: _omit, ...rest } = c;
      return n ? { ...rest, [p.id]: n } : rest;
    });
    scanRef.current?.focus();
  };

  const venta = useMutation({
    mutationFn: (body: NuevaVenta) => salesService.createSale(body),
    onSuccess: (sale) => {
      setCart({}); setPaid(''); setFolio(''); setQ('');
      toast(`Venta registrada. Cobrado: ${formatCLP(sale.montoCobrado)}${sale.vuelto !== null ? ` · Vuelto: ${formatCLP(sale.vuelto)}` : ''}`);
      for (const key of ['products', 'conteo', 'kardex', 'dashboard', 'bitacora', 'resumen-cobros', 'alerts']) qc.invalidateQueries({ queryKey: [key] });
      scanRef.current?.focus();
    },
    onError: (e) => { toast(getErrorMessage(e), 'danger'); void calculo.refetch(); },
  });

  const cobrar = () => {
    if (venta.isPending || !importes) return;
    if (medio === 'EFECTIVO' && !efectivoValido) return toast('Ingresa efectivo suficiente para el monto a cobrar', 'warning');
    venta.mutate({medioPago:medio,lineas:items,montoCobroEsperado:importes.montoCobrado,totalComercialEsperado:importes.totalComercial,
      ...(medio === 'EFECTIVO' && {recibido}), ...(folio.trim() && {folioExterno:folio.trim()})});
  };

  const onScanKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const v = q.trim();
    if (!v) return cobrar(); // Enter con el campo vacío = cobrar
    const exacto = productos.find((p) => p.codigoBarras === v || p.codigo === v);
    const candidatos = productos.filter((p) => p.nombre.toLowerCase().includes(v.toLowerCase()));
    const elegido = exacto ?? (candidatos.length === 1 ? candidatos[0] : undefined);
    if (!elegido) {
      return toast(candidatos.length ? 'Hay varios productos: elige uno de la tabla' : `No existe un producto con "${v}"`, 'warning');
    }
    add(elegido);
    setQ('');
  };

  return (
    <fieldset className="pos-workspace" disabled={venta.isPending}><div className="pos-layout">
        <Card as="section" aria-labelledby="pos-catalogo"><Card.Body>
          <div className="pos-heading">
            <i className="bi bi-grid" aria-hidden="true" />
            <h2 id="pos-catalogo">Catálogo de productos</h2>
          </div>
          <Form.Label htmlFor="pos-search">Buscar producto o escanear código</Form.Label>
          <div className="pos-search">
            <i className="bi bi-search" aria-hidden="true" />
            <Form.Control id="pos-search" ref={scanRef} autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onScanKey}
              placeholder="Nombre, código o código de barras…" aria-describedby="pos-scan-help" autoComplete="off" />
          </div>
          <Form.Text id="pos-scan-help" className="d-block mb-3"><kbd>Enter</kbd> agrega el producto; con el campo vacío, cobra la venta</Form.Text>
          <DataTable loading={isLoading} data={lista} rowKey={(p) => p.id} columns={[
            { header: 'Producto', cell: (p) => <><strong>{p.nombre}</strong><small className="pos-code">{p.codigo}</small></> },
            { header: 'Stock', cell: (p) => p.stock },
            { header: 'Precio', className: 'pos-price', cell: (p) => precioCLP.format(p.precioVenta) },
            { header: '', cell: (p) => <Button size="sm" variant="outline-primary" aria-label={`Agregar ${p.nombre}`} onClick={() => add(p)}><i className="bi bi-plus-lg" /></Button> },
          ]} />
        </Card.Body></Card>
        <Card as="section" aria-labelledby="pos-ticket"><Card.Body>
          <div className="pos-heading">
            <i className="bi bi-receipt" aria-hidden="true" />
            <h2 id="pos-ticket">Venta actual</h2>
            <span className="pos-count">{unidades} {unidades === 1 ? 'unidad' : 'unidades'}</span>
          </div>

          <div className="mb-3">
            {lineas.length === 0 && <p className="text-muted mb-0 py-2">Escanea o agrega productos para comenzar.</p>}
            {lineas.map(({ p }) => (
               <div key={p.id} className="pos-line">
                 <div><strong>{p.nombre}</strong><small className="pos-code">{precioCLP.format(p.precioVenta)} c/u</small></div>
                 <div className="pos-quantity">
                <Button size="sm" variant="outline-secondary" aria-label={`Quitar una unidad de ${p.nombre}`} onClick={() => add(p, -1)}><i className="bi bi-dash" /></Button>
                 <Form.Control type="number" min="0.001" step="0.001" max={p.stock} aria-label={`Cantidad de ${p.nombre}`}
                  value={cart[p.id]} onChange={e=>setCart({...cart,[p.id]:e.target.value})}/>
                <Button size="sm" variant="outline-secondary" aria-label={`Agregar una unidad de ${p.nombre}`} onClick={() => add(p, 1)}><i className="bi bi-plus" /></Button>
                 </div>
              </div>
            ))}
          </div>

          <div className="pos-totals" aria-live="polite">
            <div>Total comercial: <strong id="total-comercial">{importes ? formatCLP(importes.totalComercial) : '—'}</strong></div>
            <div>Ajuste por redondeo: <strong id="ajuste-redondeo">{importes ? formatCLP(importes.ajusteRedondeo) : '—'}</strong></div>
            <div>Monto a cobrar: <strong id="monto-cobro">{importes ? formatCLP(importes.montoCobrado) : '—'}</strong></div>
          </div>
          {lineas.length > 0 && !cantidadesValidas && <Alert variant="warning">Revisa las cantidades y el stock disponible.</Alert>}
          {calculo.error && <Alert variant="danger">{getErrorMessage(calculo.error)}</Alert>}

           <fieldset className="mb-3"><legend className="form-label">Medio de pago</legend>
             <div className="pos-methods">{MEDIOS.map((m) => (
                 <Button key={m.id} variant={medio === m.id ? 'primary' : 'outline-secondary'} aria-pressed={medio === m.id}
                  onClick={() => { setMedio(m.id); scanRef.current?.focus(); }}>
                   <i className={`bi ${m.icon}`} aria-hidden="true" />{m.label}
                </Button>
             ))}</div>
           </fieldset>

          {medio === 'EFECTIVO' && (
            <div className="mb-3">
              <Form.Label htmlFor="paid" className="text-muted mb-1">Paga con</Form.Label>
              <Form.Control id="paid" type="number" min={0} step={1} inputMode="numeric" value={paid}
                onChange={(e) => setPaid(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && cobrar()} />
              <div className="d-flex flex-wrap gap-2 mt-2">
                <Button size="sm" variant="outline-secondary" disabled={!importes} onClick={() => setPaid(String(importes?.montoCobrado))}>Exacto</Button>
                {BILLETES.map((b) => (
                  <Button key={b} size="sm" variant="outline-secondary" onClick={() => setPaid(String(b))}>{formatCLP(b)}</Button>
                ))}
              </div>
              <div className="fw-semibold mt-2" aria-live="polite">
                {!paid || !importes ? 'Ingresa el monto recibido' : efectivoValido ? `Vuelto: ${formatCLP(recibido - importes.montoCobrado)}` : 'Ingresa un monto entero suficiente'}
              </div>
            </div>
          )}

          <Form.Group className="mb-2" controlId="folio"><Form.Label>Referencia tributaria externa (opcional)</Form.Label>
            <Form.Control value={folio} maxLength={30} onChange={e=>setFolio(e.target.value)} />
            <Form.Text>Registra el folio emitido fuera del sistema. El POS no emite documentos tributarios.</Form.Text>
          </Form.Group>

          <Button size="lg" className="pos-charge w-100 mt-2 fw-semibold" onClick={cobrar} disabled={venta.isPending || !importes || (medio === 'EFECTIVO' && !efectivoValido)}>
            {venta.isPending ? 'Registrando…' : 'Cobrar'}
          </Button>
        </Card.Body></Card>
    </div></fieldset>
  );
}
