import { useRef, useState } from 'react';
import { Alert, Button, Col, Form, Row } from 'react-bootstrap';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import DataTable from '../../../components/ui/DataTable';
import KpiCard from '../../../components/ui/KpiCard';
import ReadOnlyNotice from '../../../components/ui/ReadOnlyNotice';
import { getErrorMessage } from '../../../services/api';
import { downloadBlob } from '../../../utils/downloadBlob';
import { useToast } from '../../../context/ToastContext';
import { useAuth } from '../../auth/hooks/useAuth';
import { documentsService, type TipoImportacion } from '../services/documents.service';

export default function ImportWizard() {
  const { can } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [tipo, setTipo] = useState<TipoImportacion>('XML_DTE');
  const [periodo,setPeriodo] = useState(new Date().toISOString().slice(0,7));
  const xml=tipo==='XML_DTE';
  const toast=useToast();
  const qc = useQueryClient();
  const importar = useMutation({ mutationFn: (f:File) => tipo==='XML_DTE'? documentsService.importarXml(f) : documentsService.importarRcv(f,tipo,periodo),
    onSuccess: resultado => {
      if (xml && resultado.estado !== 'RECHAZADO') void qc.invalidateQueries({queryKey:['documentos']});
      void qc.invalidateQueries({queryKey:['comparacion-rcv']});
    } });
  const cargar = (f?: File) => {
    if (!xml && !periodo) return toast('Selecciona el período del libro.','warning');
    if (f && !importar.isPending) importar.mutate(f);
  };
  const descargar = async (libro:'COMPRA'|'VENTA')=>{
    try {downloadBlob(await documentsService.plantilla(libro),`sigem-provisional-${libro.toLowerCase()}.csv`);}
    catch(e){toast(getErrorMessage(e),'danger');}
  };
  const r = importar.data;

  if (!can('documentos:crear')) return <ReadOnlyNotice />;
  return (
    <>
      <Row className="g-2 mb-3">
        <Col md={4}><Form.Label htmlFor="tipo">Tipo de archivo</Form.Label>
          <Form.Select id="tipo" value={tipo} disabled={importar.isPending} onChange={(e) => {importar.reset();setTipo(e.target.value as TipoImportacion);}}>
            <option value="XML_DTE">Factura electrónica tipo 33 (XML)</option><option value="RCV_COMPRAS">RCV de compras (CSV)</option><option value="RCV_VENTAS">RCV de ventas (CSV)</option>
          </Form.Select></Col>
        {!xml && <Col md={3}><Form.Group controlId="rcv-periodo"><Form.Label>Período del libro</Form.Label>
          <Form.Control type="month" value={periodo} disabled={importar.isPending} onChange={e=>{importar.reset();setPeriodo(e.target.value);}}/></Form.Group></Col>}
      </Row>
      {!xml && <Alert variant="info"><strong>Perfil académico provisional.</strong> No son plantillas oficiales del SII. Usa una fila por factura tipo 33 y el RUT de tu empresa; los agregados no se concilian.
        <div className="d-flex flex-wrap gap-2 mt-2">
          <Button variant="outline-primary" size="sm" onClick={()=>descargar('COMPRA')}>Descargar plantilla de compras</Button>
          <Button variant="outline-primary" size="sm" onClick={()=>descargar('VENTA')}>Descargar plantilla de ventas</Button>
        </div></Alert>}
      {!r && (
        <div className="dropzone" role="button" tabIndex={0} onClick={() => input.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && input.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); cargar(e.dataTransfer.files[0]); }}>
          <i className="bi bi-cloud-arrow-up fs-1" />
          <div className="fw-bold">{importar.isPending ? 'Validando formato, folios duplicados y RUT…' : 'Arrastra el archivo aquí o haz clic para elegirlo'}</div>
          <div>{xml?'Un DTE individual en UTF-8, hasta 1 MiB. No se emiten documentos ni se actualiza el inventario.':
            'CSV UTF-8 con o sin BOM, separado por punto y coma, hasta 1 MiB. Revisa los errores por registro.'}</div>
          <input ref={input} type="file" hidden disabled={importar.isPending} accept={xml?'.xml,application/xml,text/xml':'.csv,text/csv'} onClick={e=>e.stopPropagation()}
            onChange={(e) => {cargar(e.target.files?.[0]); e.target.value='';}} />
        </div>
      )}
      {importar.isError && <Alert variant="danger" className="mt-3">{getErrorMessage(importar.error)}</Alert>}
      {r && (
        <>
          <Alert variant={r.estado === 'RECHAZADO' ? 'danger' : r.estado === 'PARCIAL' ? 'warning' : r.estado === 'DUPLICADO' ? 'info' : 'success'}>
            {r.estado === 'RECHAZADO' ? 'Archivo rechazado. No se incorporó ningún documento.' : r.estado === 'PARCIAL' ? 'Importación parcial. Se guardaron las filas válidas.' :
              r.estado === 'DUPLICADO' ? (xml ? 'Archivo duplicado. Se conserva el original, sin agregar otra copia.' :
                'Sin nuevas incorporaciones. Se conserva lo registrado; revisa las filas repetidas o con error.') :
              xml ? 'Factura importada. Puedes consultarla en el repositorio.' : 'Libro importado. Puedes consultar la conciliación del período.'}
          </Alert>
          {!xml && <p>Filas repetidas: {r.repetidos} · No comparables (incluidas en «Con error»): {r.noComparables}</p>}
          <Row className="g-3 mb-3">
            <Col sm={4}><KpiCard label="Registros" value={String(r.total)} hint={r.archivo} icon="bi-files" /></Col>
            <Col sm={4}><KpiCard label="Importados" value={String(r.ok)} icon="bi-check-circle" variant="success" /></Col>
            <Col sm={4}><KpiCard label="Con error" value={String(r.error)} hint="revisa el detalle" icon="bi-x-circle" variant="danger" /></Col>
          </Row>
          {!!r.errores.length && <DataTable data={r.errores} rowKey={(e) => `${e.linea}:${e.codigo}`} columns={[
            { header: 'Línea', cell: (e) => e.linea ?? 'Archivo' },
            { header: 'Código', cell: (e) => e.codigo },
            { header: 'Detalle', cell: (e) => e.mensaje },
          ]} />}
          <Button className="mt-3" variant="outline-primary" onClick={() => importar.reset()}>Nueva carga</Button>
        </>
      )}
    </>
  );
}
