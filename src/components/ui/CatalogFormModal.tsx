import { useState, type FormEvent, type ReactNode } from 'react';
import { Alert, Button, Form, Modal } from 'react-bootstrap';
import { getErrorMessage } from '../../services/api';

interface Props {
  title: string;
  children: ReactNode;
  disabled?: boolean;
  onSave: (data: FormData) => Promise<void>;
  onClose: () => void;
}

export default function CatalogFormModal({ title, children, disabled, onSave, onClose }: Props) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || disabled) return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    try { await onSave(data); onClose(); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setPending(false); }
  };
  return <Modal show centered scrollable onHide={pending ? undefined : onClose} aria-labelledby="catalog-form-title">
    <Form onSubmit={submit}>
      <Modal.Header closeButton={!pending}><Modal.Title id="catalog-form-title">{title}</Modal.Title></Modal.Header>
      <Modal.Body>{error && <Alert variant="danger" role="alert">{error}</Alert>}{children}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" disabled={pending} onClick={onClose}>Cancelar</Button>
        <Button type="submit" disabled={pending || disabled}>{pending ? 'Guardando…' : 'Guardar'}</Button>
      </Modal.Footer>
    </Form>
  </Modal>;
}
