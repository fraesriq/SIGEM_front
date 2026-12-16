import { useState } from 'react';
import { Alert, Button } from 'react-bootstrap';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import DataTable from '../../../components/ui/DataTable';
import StatusBadge from '../../../components/ui/StatusBadge';
import { useToast } from '../../../context/ToastContext';
import { getErrorMessage } from '../../../services/api';
import { useAuth } from '../../auth/hooks/useAuth';
import { useUsuarios } from '../hooks/useAdmin';
import { adminService } from '../services/admin.service';
import UserForm, { type UserFormValues } from './UserForm';
import type { UsuarioAdmin } from '../types/admin.types';

export default function UsersTable() {
  const { can, user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const { data, isLoading, error } = useUsuarios();
  const [form, setForm] = useState<UsuarioAdmin | 'new' | null>(null);
  const refresh = () => Promise.all(['usuarios', 'bitacora'].map((key) => qc.invalidateQueries({ queryKey: [key] })));
  const deactivate = useMutation({
    mutationFn: (id: number) => adminService.setActivo(id, false),
    onSuccess: async (_, id) => {
      if (user?.id === id) window.dispatchEvent(new Event('auth:changed'));
      toast('Cuenta desactivada'); await refresh();
    },
    onError: (e) => toast(getErrorMessage(e), 'danger'),
  });

  const save = async (v: UserFormValues) => {
    try {
      if (form === 'new') { await adminService.createUsuario(v); toast('Usuario creado'); }
      else if (form) {
        await adminService.updateUsuario(form.id, v);
        if (user?.id === form.id) window.dispatchEvent(new Event('auth:changed'));
        toast('Usuario actualizado');
      }
      setForm(null);
      await refresh();
    }
    catch (e) { toast(getErrorMessage(e), 'danger'); }
  };
  return (
    <>
      {error && <Alert variant="danger">{getErrorMessage(error)}</Alert>}
      {can('usuarios:crear') && <Button className="mb-3" onClick={() => setForm('new')}><i className="bi bi-person-plus me-1" />Nuevo usuario</Button>}
      <DataTable searchable loading={isLoading} data={data} rowKey={(u) => u.id} columns={[
        { header: 'Nombre', cell: (u) => u.nombre },
        { header: 'Correo', cell: (u) => u.email },
        { header: 'Rol', cell: (u) => u.rol },
        { header: 'Último acceso', cell: (u) => u.ultimoLogin ?? '—' },
        { header: 'Estado', cell: (u) => <>{u.activo ? 'Activo' : 'Inactivo'} {u.bloqueado && <StatusBadge value="BLOQUEADO" />}</> },
        { header: 'Acciones', cell: (u) => <div className="d-flex gap-2">
          {can('usuarios:editar') && <Button size="sm" variant="outline-primary" onClick={() => setForm(u)}>Editar</Button>}
          {can('usuarios:eliminar') && u.activo && <Button size="sm" variant="outline-danger" disabled={deactivate.isPending}
            onClick={() => { if (window.confirm(`¿Desactivar la cuenta de ${u.nombre}?`)) deactivate.mutate(u.id); }}>Desactivar</Button>}
        </div> },
      ]} />
      {form && <UserForm worker={form === 'new' ? null : form} onHide={() => setForm(null)} onSubmit={save} />}
    </>
  );
}
