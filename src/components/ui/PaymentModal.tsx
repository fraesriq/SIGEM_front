import { useEffect, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { formatCLP } from '../../utils/formatCLP';

const MEDIOS = ['EFECTIVO', 'TARJETA', 'TRANSFERENCIA'];

interface Props {
  show: boolean;
  title: string;
  saldo: number;
  loading?: boolean;
  onHide: () => void;
  onConfirm: (monto: number, medioPago: string) => void;
}

/** Pide monto y medio de pago para registrar un cobro o un pago (parcial o total). */
export default function PaymentModal({ show, title, saldo, loading, onHide, onConfirm }: Props) {
  const [monto, setMonto] = useState('');
  const [medio, setMedio] = useState('EFECTIVO');
  useEffect(() => { if (show) { setMonto(String(saldo)); setMedio('EFECTIVO'); } }, [show, saldo]);

  const n = Number(monto);
  const error = !monto ? 'Ingresa un monto' : n <= 0 ? 'El monto debe ser mayor a 0' : n > saldo ? `No puede superar el saldo (${formatCLP(saldo)})` : '';

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form noValidate onSubmit={(e) => { e.preventDefault(); if (!error) onConfirm(n, medio); }}>
        <Modal.Header closeButton><Modal.Title className="h5">{title}</Modal.Title></Modal.Header>
        <Modal.Body>
          <p className="text-muted">Saldo pendiente: <strong>{formatCLP(saldo)}</strong></p>
          <Form.Group className="mb-3" controlId="pm-monto"><Form.Label>Monto</Form.Label>
            <Form.Control type="number" min={1} max={saldo} step={1} inputMode="numeric" value={monto} isInvalid={!!error}
              onChange={(e) => setMonto(e.target.value)} autoFocus />
            <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback></Form.Group>
          <Form.Group controlId="pm-medio"><Form.Label>Medio de pago</Form.Label>
            <Form.Select value={medio} onChange={(e) => setMedio(e.target.value)}>{MEDIOS.map((m) => <option key={m}>{m}</option>)}</Form.Select></Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>Cancelar</Button>
          <Button type="submit" disabled={!!error || loading}>Confirmar</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
