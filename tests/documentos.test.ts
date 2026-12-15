import { expect, test, vi } from 'vitest';
import { documentsService } from '../src/modules/documents/services/documents.service';
import { api } from '../src/services/api';

vi.mock('../src/services/api',()=>({api:{get:vi.fn(),post:vi.fn()}}));

test('envía los bytes del XML sin período impuesto y devuelve el resultado del servidor',async()=>{
  const f=new File(['\uFEFF<DTE/>\r\n'],'sintetico.xml',{type:'application/xml'});
  const r={archivo:f.name,ok:0,error:0,total:1,estado:'DUPLICADO',errores:[]};
  vi.mocked(api.post).mockResolvedValueOnce({data:r});
  expect(await documentsService.importarXml(f)).toEqual(r);
  const [ruta,body]=vi.mocked(api.post).mock.calls[0];
  expect(ruta).toBe('/importaciones');
  expect([...(body as FormData).keys()]).toEqual(['file','tipo']);
  expect((body as FormData).get('tipo')).toBe('XML_DTE');
  expect(await ((body as FormData).get('file') as File).arrayBuffer()).toEqual(await f.arrayBuffer());
});

test('consulta el detalle sin cambiar las descargas existentes',async()=>{
  vi.mocked(api.get).mockResolvedValueOnce({data:{folio:'8101',detalles:[]}});
  expect(await documentsService.detalle(8)).toEqual({folio:'8101',detalles:[]});
  expect(api.get).toHaveBeenLastCalledWith('/documentos/8');
  vi.mocked(api.get).mockResolvedValueOnce({data:new Blob(['<DTE/>'])});
  expect(await (await documentsService.descargarXml(8)).text()).toEqual('<DTE/>');
  expect(api.get).toHaveBeenLastCalledWith('/documentos/8/xml',{responseType:'blob'});
});
