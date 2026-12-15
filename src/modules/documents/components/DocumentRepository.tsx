import { useState } from 'react';
import { Alert, Button, Modal, Spinner } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import DataTable from '../../../components/ui/DataTable';
import StatusBadge from '../../../components/ui/StatusBadge';
import { getErrorMessage } from '../../../services/api';
import { formatDate } from '../../../utils/formatDate';
import { downloadBlob } from '../../../utils/downloadBlob';
import { useDocumentos } from '../hooks/useDocuments';
import { documentsService } from '../services/documents.service';
import { useToast } from '../../../context/ToastContext';

const moneda = new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:2});

export default function DocumentRepository() {
  const { data, isLoading } = useDocumentos();
  const toast = useToast();
  const [seleccion, setSeleccion] = useState<number | null>(null);
  const consulta = useQuery({queryKey:['documentos','detalle',seleccion],enabled:seleccion !== null,
    queryFn:()=>documentsService.detalle(seleccion!)});
  const detalle = consulta.data;
  const descargar = async (id:number, folio:string | number) => {
    try { downloadBlob(await documentsService.descargarXml(id), `${folio}.xml`); }
    catch (e) { toast(getErrorMessage(e),'danger'); }
  };
  return <>
    <DataTable searchable loading={isLoading} data={data?.map(d=>({...d,fechaVisible:formatDate(d.fecha)}))} rowKey={(d) => d.id} columns={[
      { header: 'Tipo', cell: (d) => d.tipo },
      { header: 'Folio', cell: (d) => d.folio },
      { header: 'Contraparte', cell: (d) => d.contraparte },
      { header: 'Emisión', cell: (d) => d.fechaVisible },
      { header: 'Total', cell: (d) => moneda.format(d.total) },
      { header: 'Estado', cell: (d) => <StatusBadge value={d.estado} /> },
      { header: '', cell: (d) => (
        <div className="d-flex gap-2"><Button size="sm" variant="outline-primary" onClick={()=>setSeleccion(d.id)}>Detalle</Button>
        <Button size="sm" variant="outline-secondary" onClick={()=>descargar(d.id,d.folio)}>
          <i className="bi bi-download me-1" />XML
        </Button></div>) },
    ]} />
    <Modal show={seleccion !== null} onHide={()=>setSeleccion(null)} size="lg">
      <Modal.Header closeButton><Modal.Title>Detalle del documento</Modal.Title></Modal.Header>
      <Modal.Body>
        {consulta.isLoading ? <Spinner role="status" /> : consulta.isError ? <Alert variant="danger">{getErrorMessage(consulta.error)}</Alert> :
          detalle && <>
            <p><strong>Tipo {detalle.tipo} · Folio {detalle.folio}</strong> · {detalle.origen} · {formatDate(detalle.fecha)}</p>
            <p>RUT emisor: {detalle.rutEmisor} · RUT receptor: {detalle.rutReceptor}</p>
            <p>Neto: {detalle.neto} · Exento: {detalle.exento} · IVA: {detalle.iva} · Total: {detalle.total}</p>
            <DataTable data={detalle.detalles} rowKey={d=>d.linea} columns={[
              {header:'Línea',cell:d=>d.linea},{header:'Descripción',cell:d=>d.descripcion},
              {header:'Cantidad',cell:d=>d.cantidad},{header:'Precio unitario',cell:d=>d.precio},{header:'Monto',cell:d=>d.monto},
            ]}/>
          </>}
      </Modal.Body>
      <Modal.Footer><Button variant="secondary" onClick={()=>setSeleccion(null)}>Cerrar</Button></Modal.Footer>
    </Modal>
  </>;
}
