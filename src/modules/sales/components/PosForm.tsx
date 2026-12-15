import { useRef, useState, type KeyboardEvent } from 'react';
import { Badge, Button, Card, Col, Collapse, Form, Row } from 'react-bootstrap';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import DataTable from '../../../components/ui/DataTable';
import { useToast } from '../../../context/ToastContext';
import { useDebounce } from '../../../hooks/useDebounce';
import { getErrorMessage } from '../../../services/api';
import { formatCLP } from '../../../utils/formatCLP';
import { useProducts } from '../../inventory/hooks/useInventory'; // dependencia entre módulos: solo lectura
import type { Producto } from '../../inventory/types/inventory.types';
import { useClientes } from '../hooks/useSales';
import { salesService } from '../services/sales.service';

type Medio = 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';
const MEDIOS: { id: Medio; label: string; icon: string }[] = [
  { id: 'EFECTIVO', label: 'Efectivo', icon: 'bi-cash-coin' },
  { id: 'TARJETA', label: 'Tarjeta', icon: 'bi-credit-card' },
  { id: 'TRANSFERENCIA', label: 'Transferencia', icon: 'bi-bank' },
];
const BILLETES = [5000, 10000, 20000];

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
  const { data: clientes = [] } = useClientes();

  const [q, setQ] = useState('');
  const dq = useDebounce(q, 200).toLowerCase();
  const [cart, setCart] = useState<Record<number, number>>({});
  const [medio, setMedio] = useState<Medio>('EFECTIVO');
  const [paid, setPaid] = useState('');
  const [more, setMore] = useState(false);
  const [clienteId, setClienteId] = useState('');
  const [formaPago, setFormaPago] = useState<'CONTADO' | 'CREDITO'>('CONTADO');
  const [folio, setFolio] = useState('');

  const lista = productos.filter((p) => `${p.nombre}${p.codigo}${p.codigoBarras ?? ''}`.toLowerCase().includes(dq));
  const lineas = Object.entries(cart)
    .map(([id, qty]) => ({ p: productos.find((x) => x.id === Number(id)), qty }))
    .filter((l): l is { p: Producto; qty: number } => !!l.p);
  const total = lineas.reduce((s, l) => s + l.p.precioVenta * l.qty, 0);
  const unidades = lineas.reduce((s, l) => s + l.qty, 0);
  const recibido = Number(paid || 0);

  const add = (p: Producto, d = 1) => {
    const n = (cart[p.id] ?? 0) + d;
    if (n > p.stock) return toast(`Stock insuficiente de ${p.nombre} (${p.stock})`, 'warning');
    setCart((c) => {
      const { [p.id]: _omit, ...rest } = c;
      return n > 0 ? { ...rest, [p.id]: n } : rest;
    });
    scanRef.current?.focus();
  };

  const venta = useMutation({
    mutationFn: () => salesService.createSale({
      clienteId: clienteId ? Number(clienteId) : undefined,
      formaPago, medioPago: medio, folioExterno: folio || undefined,
      lineas: lineas.map((l) => ({ productoId: l.p.id, cantidad: l.qty })),
    }),
    onSuccess: () => {
      setCart({}); setPaid(''); setFolio(''); setClienteId(''); setFormaPago('CONTADO'); setMore(false); setQ('');
      for (const key of ['products', 'conteo', 'kardex']) qc.invalidateQueries({ queryKey: [key] });
      scanRef.current?.focus();
    },
    onError: (e) => toast(getErrorMessage(e), 'danger'),
  });

  const cobrar = () => {
    if (!lineas.length) return toast('Agrega al menos un producto', 'warning');
    if (medio === 'EFECTIVO' && recibido < total) return toast('El monto recibido no cubre el total', 'warning');
    const aviso = medio === 'EFECTIVO'
      ? `Venta registrada. Vuelto: ${formatCLP(recibido - total)}`
      : 'Venta registrada: stock descontado y kardex actualizado';
    venta.mutate(undefined, { onSuccess: () => toast(aviso) });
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
    <Row className="g-3">
      {/* Catálogo + campo de escaneo */}
      <Col lg={7}>
        <Card className="shadow-sm"><Card.Body>
          <Form.Control ref={scanRef} autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onScanKey}
            placeholder="Buscar o escanear código de barras…" aria-label="Buscar producto o escanear código" autoComplete="off" />
          <Form.Text className="d-block mb-3"><i className="bi bi-arrow-return-left me-1" />Enter agrega el producto; con el campo vacío, cobra la venta</Form.Text>
          <DataTable loading={isLoading} data={lista} rowKey={(p) => p.id} columns={[
            { header: 'Producto', cell: (p) => p.nombre },
            { header: 'Stock', cell: (p) => p.stock },
            { header: 'Precio', cell: (p) => formatCLP(p.precioVenta) },
            { header: '', cell: (p) => <Button size="sm" variant="outline-primary" aria-label={`Agregar ${p.nombre}`} onClick={() => add(p)}><i className="bi bi-plus-lg" /></Button> },
          ]} />
        </Card.Body></Card>
      </Col>

      {/* Venta actual */}
      <Col lg={5}>
        <Card className="shadow-sm"><Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <Card.Title className="h6 mb-0">Venta actual</Card.Title>
            <Badge bg="secondary">{unidades} {unidades === 1 ? 'unidad' : 'unidades'}</Badge>
          </div>

          <div className="mb-3">
            {lineas.length === 0 && <p className="text-muted mb-0 py-2">Escanea o agrega productos para comenzar.</p>}
            {lineas.map(({ p, qty }) => (
              <div key={p.id} className="d-flex align-items-center gap-2 py-2 border-top">
                <span className="flex-grow-1 text-truncate">{p.nombre}</span>
                <Button size="sm" variant="outline-secondary" aria-label={`Quitar una unidad de ${p.nombre}`} onClick={() => add(p, -1)}><i className="bi bi-dash" /></Button>
                <strong style={{ minWidth: 20 }} className="text-center">{qty}</strong>
                <Button size="sm" variant="outline-secondary" aria-label={`Agregar una unidad de ${p.nombre}`} onClick={() => add(p, 1)}><i className="bi bi-plus" /></Button>
                <span className="text-end" style={{ minWidth: 80 }}>{formatCLP(p.precioVenta * qty)}</span>
              </div>
            ))}
          </div>

          <div className="bg-light rounded p-3 d-flex justify-content-between align-items-baseline mb-3">
            <span className="text-muted">Total</span>
            <span className="display-6 fw-bold">{formatCLP(total)}</span>
          </div>

          <Row className="g-2 mb-3">
            {MEDIOS.map((m, i) => (
              <Col xs={i === 2 ? 12 : 6} key={m.id}>
                <Button className="w-100" variant={medio === m.id ? 'primary' : 'outline-secondary'} aria-pressed={medio === m.id}
                  onClick={() => { setMedio(m.id); scanRef.current?.focus(); }}>
                  <i className={`bi ${m.icon} me-2`} />{m.label}
                </Button>
              </Col>
            ))}
          </Row>

          {medio === 'EFECTIVO' && (
            <div className="mb-3">
              <Form.Label htmlFor="paid" className="text-muted mb-1">Paga con</Form.Label>
              <Form.Control id="paid" type="number" min={0} step={1} inputMode="numeric" value={paid}
                onChange={(e) => setPaid(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && cobrar()} />
              <div className="d-flex flex-wrap gap-2 mt-2">
                <Button size="sm" variant="outline-secondary" onClick={() => setPaid(String(total))}>Exacto</Button>
                {BILLETES.map((b) => (
                  <Button key={b} size="sm" variant="outline-secondary" onClick={() => setPaid(String(b))}>{formatCLP(b)}</Button>
                ))}
              </div>
              <div className={`fw-semibold mt-2 ${!paid ? 'text-muted' : recibido >= total ? 'text-success' : 'text-danger'}`}>
                {!paid ? 'Ingresa el monto recibido' : recibido >= total ? `Vuelto: ${formatCLP(recibido - total)}` : `Falta: ${formatCLP(total - recibido)}`}
              </div>
            </div>
          )}

          <Button variant="outline-secondary" size="sm" className="w-100 mb-2" onClick={() => setMore((m) => !m)} aria-expanded={more}>
            Más opciones: cliente, crédito y folio
          </Button>
          <Collapse in={more}>
            <div>
              <div className="pt-2">
                <Form.Group className="mb-2" controlId="cliente"><Form.Label>Cliente</Form.Label>
                  <Form.Select value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
                    <option value="">Consumidor final</option>
                    {clientes.map((c) => <option key={c.id} value={c.id}>{c.razonSocial}</option>)}
                  </Form.Select></Form.Group>
                <Form.Group className="mb-2" controlId="forma"><Form.Label>Forma de pago</Form.Label>
                  <Form.Select value={formaPago} onChange={(e) => setFormaPago(e.target.value as 'CONTADO' | 'CREDITO')}>
                    <option value="CONTADO">Contado</option><option value="CREDITO">Crédito</option></Form.Select></Form.Group>
                <Form.Group className="mb-2" controlId="folio"><Form.Label>Folio del documento externo</Form.Label>
                  <Form.Control value={folio} onChange={(e) => setFolio(e.target.value)} placeholder="Ej: 20331" />
                  <Form.Text>El sistema no emite DTE: aquí solo se registra el folio emitido en otro sistema.</Form.Text></Form.Group>
              </div>
            </div>
          </Collapse>

          <Button size="lg" className="w-100 mt-2 fw-semibold" onClick={cobrar} disabled={venta.isPending}>
            {venta.isPending ? 'Registrando…' : 'Cobrar'}
          </Button>
        </Card.Body></Card>
      </Col>
    </Row>
  );
}