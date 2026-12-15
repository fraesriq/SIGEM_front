import { Button, Form, Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { UsuarioAdmin } from '../types/admin.types';

const ROLES = ['ADMIN', 'ADMINISTRATIVO', 'BODEGA', 'VENTAS', 'CONTADOR'] as const;
const schema = (editing: boolean) => z.object({
  nombre: z.string().trim().min(3, 'Ingresa el nombre completo'),
  email: z.string().trim().email('Correo inválido'),
  rol: z.enum(ROLES),
  password: editing ? z.string().default('') : z.string().min(8, 'Mínimo 8 caracteres'),
});
export type UserFormValues = z.infer<ReturnType<typeof schema>>;

interface Props { worker: UsuarioAdmin | null; onHide: () => void; onSubmit: (v: UserFormValues) => Promise<void> }

export default function UserForm({ worker, onHide, onSubmit }: Props) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<UserFormValues>({ resolver: zodResolver(schema(!!worker)), defaultValues: {
      nombre: worker?.nombre ?? '', email: worker?.email ?? '', rol: worker?.rol ?? 'VENTAS', password: '',
    } });
  return (
    <Modal show onHide={isSubmitting ? undefined : onHide} centered>
      <Form noValidate onSubmit={handleSubmit(onSubmit)}>
        <Modal.Header closeButton={!isSubmitting}><Modal.Title className="h5">{worker ? 'Editar usuario' : 'Nuevo usuario'}</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-2" controlId="u-nombre"><Form.Label>Nombre</Form.Label>
            <Form.Control isInvalid={!!errors.nombre} {...register('nombre')} />
            <Form.Control.Feedback type="invalid">{errors.nombre?.message}</Form.Control.Feedback></Form.Group>
          <Form.Group className="mb-2" controlId="u-email"><Form.Label>Correo</Form.Label>
            <Form.Control type="email" isInvalid={!!errors.email} {...register('email')} />
            <Form.Control.Feedback type="invalid">{errors.email?.message}</Form.Control.Feedback></Form.Group>
          <Form.Group className="mb-2" controlId="u-rol"><Form.Label>Rol</Form.Label>
            <Form.Select {...register('rol')}>{ROLES.map((r) => <option key={r}>{r}</option>)}</Form.Select></Form.Group>
          {!worker && <Form.Group controlId="u-pass"><Form.Label>Contraseña inicial</Form.Label>
            <Form.Control type="password" autoComplete="new-password" isInvalid={!!errors.password} {...register('password')} />
            <Form.Control.Feedback type="invalid">{errors.password?.message}</Form.Control.Feedback></Form.Group>}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" disabled={isSubmitting} onClick={onHide}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting}>{worker ? 'Guardar cambios' : 'Crear usuario'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
