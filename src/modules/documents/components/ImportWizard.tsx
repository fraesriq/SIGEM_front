import { useRef, useState } from 'react';
import { Alert, Button, Col, Form, Row } from 'react-bootstrap';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import DataTable from '../../../components/ui/DataTable';
import KpiCard from '../../../components/ui/KpiCard';
import ReadOnlyNotice from '../../../components/ui/ReadOnlyNotice';
import { getErrorMessage } from '../../../services/api';
import { useAuth } from '../../auth/hooks/useAuth';
import { documentsService, type TipoImportacion } from '../services/documents.service';

export default function ImportWizard() {
  const { can } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [tipo, setTipo] = useState<TipoImportacion>('XML_DTE');
  const qc = useQueryClient();
  const importar = useMutation({ mutationFn: documentsService.importarXml,
    onSuccess: resultado => { if (resultado.estado !== 'RECHAZADO') void qc.invalidateQueries({queryKey:['documentos']}); } });
  const cargar = (f?: File) => { if (f && tipo === 'XML_DTE' && !importar.isPending) importar.mutate(f); };
  const r = importar.data;

  if (!can('documentos:crear')) return <ReadOnlyNotice />;
  return (
    <>
      <Row className="g-2 mb-3">
        <Col md={4}><Form.Label htmlFor="tipo">Tipo de archivo</Form.Label>
          <Form.Select id="tipo" value={tipo} disabled={importar.isPending} onChange={(e) => {importar.reset();setTipo(e.target.value as TipoImportacion);}}>
            <option value="XML_DTE">Factura electrónica tipo 33 (XML)</option><option value="RCV_COMPRAS">RCV de compras (CSV)</option><option value="RCV_VENTAS">RCV de ventas (CSV)</option>
          </Form.Select></Col>
      </Row>
      {tipo !== 'XML_DTE' && <Alert variant="info">La carga de este libro está pendiente de acreditar su formato de exportación de detalle. No se procesarán archivos CSV.</Alert>}
      {tipo === 'XML_DTE' && !r && (
        <div className="dropzone" role="button" tabIndex={0} onClick={() => input.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && input.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); cargar(e.dataTransfer.files[0]); }}>
          <i className="bi bi-cloud-arrow-up fs-1" />
          <div className="fw-bold">{importar.isPending ? 'Validando formato, folios duplicados y RUT…' : 'Arrastra el archivo aquí o haz clic para elegirlo'}</div>
          <div>Un DTE individual en UTF-8, hasta 1 MiB. No se emiten documentos ni se actualiza el inventario.</div>
          <input ref={input} type="file" hidden disabled={importar.isPending} accept=".xml,application/xml,text/xml" onClick={e=>e.stopPropagation()}
            onChange={(e) => {cargar(e.target.files?.[0]); e.target.value='';}} />
        </div>
      )}
      {importar.isError && <Alert variant="danger" className="mt-3">{getErrorMessage(importar.error)}</Alert>}
      {r && (
        <>
          <Alert variant={r.estado === 'RECHAZADO' ? 'danger' : r.estado === 'DUPLICADO' ? 'info' : 'success'}>
            {r.estado === 'RECHAZADO' ? 'Archivo rechazado. No se incorporó ningún documento.' :
              r.estado === 'DUPLICADO' ? 'Archivo duplicado. Se conserva el original, sin agregar otra copia.' : 'Factura importada. Puedes consultarla en el repositorio.'}
          </Alert>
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
