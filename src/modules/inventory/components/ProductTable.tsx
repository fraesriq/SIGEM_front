import { useState } from 'react';
import { Alert, Button } from 'react-bootstrap';
import { useQueryClient } from '@tanstack/react-query';
import DataTable from '../../../components/ui/DataTable';
import StatusBadge from '../../../components/ui/StatusBadge';
import { useToast } from '../../../context/ToastContext';
import { getErrorMessage } from '../../../services/api';
import { formatDate } from '../../../utils/formatDate';
import { useAuth } from '../../auth/hooks/useAuth';
import { useProducts } from '../hooks/useInventory';
import { inventoryService } from '../services/inventory.service';
import type { Producto, ProductoInput } from '../types/inventory.types';
import { situacionStock } from '../utils';
import ProductForm from './ProductForm';

const price = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 2 });

export default function ProductTable() {
  const { data, isLoading, error } = useProducts();
  const { can } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState<Producto | 'new' | null>(null);
  const current = form && form !== 'new' ? form : null;
  const save = async (body: ProductoInput) => {
    if (current) await inventoryService.updateProduct(current.id, body);
    else await inventoryService.createProduct(body);
    toast(current ? 'Producto actualizado' : 'Producto registrado');
    await Promise.all(['products','kardex','conteo','bitacora'].map(key => qc.invalidateQueries({queryKey:[key]})));
  };
  return <>
    {error && <Alert variant="danger">{getErrorMessage(error)}</Alert>}
    {can('inventario:crear') && <Button className="mb-3" onClick={() => setForm('new')}>Nuevo producto</Button>}
    <DataTable searchable loading={isLoading} data={data} rowKey={(p) => p.id} columns={[
      { header: 'Código', cell: (p) => p.codigo },
      { header: 'Producto', cell: (p) => p.nombre },
      { header: 'Categoría', cell: (p) => p.categoria },
      { header: 'Unidad', cell: (p) => p.unidad },
      { header: 'Costo', cell: (p) => price.format(p.costoPromedio) },
      { header: 'Stock', cell: (p) => p.stock },
      { header: 'Mín / Máx', cell: (p) => `${p.stockMinimo} / ${p.stockMaximo ?? '—'}` },
      { header: 'Precio', cell: (p) => price.format(p.precioVenta) },
      { header: 'Vence', cell: (p) => p.vencimiento ? formatDate(p.vencimiento) : p.controlaVencimiento ? 'Sin lote vigente' : '—' },
      { header: 'Situación', cell: (p) => <StatusBadge value={situacionStock(p)} /> },
      { header: 'Acciones', cell: (p) => can('inventario:editar') && <Button size="sm" variant="outline-primary"
        onClick={() => setForm(p)}>Editar</Button> },
    ]} />
    {form && <ProductForm product={current} units={[...new Set((data ?? []).map(p => p.unidad))]} onSave={save} onClose={() => setForm(null)}/>}
  </>;
}
