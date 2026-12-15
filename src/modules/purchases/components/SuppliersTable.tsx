import { useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import DataTable from '../../../components/ui/DataTable';
import CatalogFormModal from '../../../components/ui/CatalogFormModal';
import { useToast } from '../../../context/ToastContext';
import { getErrorMessage } from '../../../services/api';
import { validarRutProveedor } from '../supplierRut';
import { useAuth } from '../../auth/hooks/useAuth';
import { purchasesService } from '../services/purchases.service';
import type { Proveedor, ProveedorInput } from '../types/purchases.types';

const fields = [
  ['rut', 'RUT', 12], ['razonSocial', 'Razón social', 150], ['contactoNombre', 'Nombre de contacto', 100],
  ['email', 'Correo', 120], ['telefono', 'Teléfono', 30], ['direccion', 'Dirección', 200],
] as const;

export default function SuppliersTable() {
  const { can } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ['proveedores'], queryFn: purchasesService.getProveedores });
  const [form, setForm] = useState<Proveedor | 'new' | null>(null);
  const current = form && form !== 'new' ? form : null;
  const save = async (values: FormData) => {
    const text = (key: string) => String(values.get(key) ?? '').trim();
    const body: ProveedorInput = {
      rut: text('rut'), razonSocial: text('razonSocial'), contactoNombre: text('contactoNombre') || null,
      email: text('email') || null, telefono: text('telefono') || null, direccion: text('direccion') || null,
    };
    if (!validarRutProveedor(body.rut)) throw new Error('Revisa el RUT y su dígito verificador.');
    for (const [key, label, limit] of fields) {
      if ([...(body[key] ?? '')].length > limit) throw new Error(`${label}: el máximo es de ${limit} caracteres.`);
    }
    if (current) await purchasesService.updateProveedor(current.id, body);
    else await purchasesService.createProveedor(body);
    toast(current ? 'Proveedor actualizado' : 'Proveedor registrado');
    await Promise.all(['proveedores', 'ordenes', 'recepcion', 'por-pagar', 'bitacora'].map(key => qc.invalidateQueries({queryKey:[key]})));
  };
  return <>
    {error && <Alert variant="danger">{getErrorMessage(error)}</Alert>}
    {can('compras:crear') && <Button className="mb-3" onClick={() => setForm('new')}>Nuevo proveedor</Button>}
    <DataTable searchable loading={isLoading} data={data} rowKey={p => p.id} columns={[
      ...fields.map(([key, header]) => ({header, cell: (p: Proveedor) => p[key] || '—'})),
      { header: 'Acciones', cell: p => can('compras:editar') && <Button size="sm" variant="outline-primary" onClick={() => setForm(p)}>Editar</Button> },
    ]}/>
    {form && <CatalogFormModal title={current ? 'Editar proveedor' : 'Nuevo proveedor'} onClose={() => setForm(null)} onSave={save}>
      {fields.map(([key, label]) => <Form.Group key={key} controlId={`proveedor-${key}`} className="mb-2">
        <Form.Label>{label}{key !== 'rut' && key !== 'razonSocial' ? ' (opcional)' : ''}</Form.Label>
        <Form.Control name={key} type={key === 'email' ? 'email' : key === 'telefono' ? 'tel' : 'text'}
          required={key === 'rut' || key === 'razonSocial'} defaultValue={current?.[key] ?? ''}/>
      </Form.Group>)}
    </CatalogFormModal>}
  </>;
}
