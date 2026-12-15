import { Alert, Form } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import CatalogFormModal from '../../../components/ui/CatalogFormModal';
import { getErrorMessage } from '../../../services/api';
import { inventoryService } from '../services/inventory.service';
import type { Producto, ProductoInput } from '../types/inventory.types';

interface Props {
  product: Producto | null;
  units: string[];
  onSave: (values: ProductoInput) => Promise<void>;
  onClose: () => void;
}
export default function ProductForm({ product, units, onSave, onClose }: Props) {
  const categories = useQuery({ queryKey: ['categorias'], queryFn: inventoryService.getCategorias });
  const save = (form: FormData) => {
    const field = (name: string) => String(form.get(name) ?? '').trim();
    return onSave({
      codigo: field('codigo'), nombre: field('nombre'), unidad: field('unidad'),
      categoriaId: field('categoriaId') ? Number(field('categoriaId')) : null,
      costoPromedio: Number(field('costoPromedio')), precioVenta: Number(field('precioVenta')),
      stockMinimo: Number(field('stockMinimo')), controlaVencimiento: form.has('controlaVencimiento'),
    });
  };
  return <CatalogFormModal title={product ? 'Editar producto' : 'Nuevo producto'} onSave={save} onClose={onClose}
    disabled={categories.isLoading || categories.isError}>
    {categories.error && <Alert variant="danger">{getErrorMessage(categories.error)}</Alert>}
    <div className="row g-2">
      {([['codigo', 'Código', 40], ['nombre', 'Nombre', 150], ['unidad', 'Unidad de medida', 15]] as const).map(([key,label,limit]) =>
        <Form.Group key={key} className={key === 'nombre' ? 'col-12' : 'col-sm-6'} controlId={`producto-${key}`}>
          <Form.Label>{label}</Form.Label>
          <Form.Control name={key} required maxLength={limit} defaultValue={product?.[key] ?? (key === 'unidad' ? 'UN' : '')}
            list={key === 'unidad' ? 'unidades-producto' : undefined}/>
        </Form.Group>)}
      <datalist id="unidades-producto">{units.map(u => <option value={u} key={u}/>)}</datalist>
      <Form.Group className="col-sm-6" controlId="producto-categoriaId">
        <Form.Label>Categoría</Form.Label>
        <Form.Select name="categoriaId" defaultValue={product?.categoriaId ?? ''} key={categories.isSuccess ? 'ready' : 'loading'}>
          <option value="">Sin categoría</option>
          {categories.data?.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </Form.Select>
      </Form.Group>
      {([['costoPromedio','Costo promedio',0.01], ['precioVenta','Precio de venta',0.01], ['stockMinimo','Stock mínimo',0.001]] as const).map(([key,label,step]) =>
        <Form.Group key={key} className="col-sm-6" controlId={`producto-${key}`}>
          <Form.Label>{label}</Form.Label>
          <Form.Control name={key} type="number" min={0} max={key === 'stockMinimo' ? 999999999.999 : 999999999999.99}
            step={step} required defaultValue={product?.[key] ?? 0}/>
        </Form.Group>)}
      <div className="col-12">
        <Form.Check id="producto-controlaVencimiento" name="controlaVencimiento" defaultChecked={product?.controlaVencimiento}
          label="Controlar vencimiento por lote"/>
        <Form.Text>Esta ficha no cambia las existencias ni las fechas de los lotes.</Form.Text>
      </div>
    </div>
  </CatalogFormModal>;
}
