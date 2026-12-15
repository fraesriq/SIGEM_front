import { expect, test, vi } from 'vitest';
import { documentsService } from '../src/modules/documents/services/documents.service';
import { api } from '../src/services/api';
vi.mock('../src/services/api',()=>({api:{get:vi.fn(),post:vi.fn()}}));

test.each(['RCV_COMPRAS','RCV_VENTAS'] as const)('carga %s con período explícito en el contrato provisional',async tipo=>{
  const file=new File(['contenido sintético'],'ejemplo.csv');
  vi.mocked(api.post).mockResolvedValue({data:{ok:1}});
  expect(await documentsService.importarRcv(file,tipo,'2026-12')).toEqual({ok:1});
  const [url,form]=vi.mocked(api.post).mock.lastCall!;
  expect(url).toBe('/importaciones/rcv');
  expect((form as FormData).get('tipo')).toBe(tipo);expect((form as FormData).get('periodo')).toBe('2026-12');
  expect(await ((form as FormData).get('file') as File).text()).toBe('contenido sintético');
});

test('descarga las dos plantillas como archivos y consulta la comparación independiente del histórico',async()=>{
  for (const libro of ['COMPRA','VENTA'] as const) {
    vi.mocked(api.get).mockResolvedValue({data:new Blob(['perfil'])});
    expect(await (await documentsService.plantilla(libro)).text()).toBe('perfil');
    expect(api.get).toHaveBeenLastCalledWith(`/rcv/plantillas/${libro}`,{responseType:'blob'});
  }
  vi.mocked(api.get).mockResolvedValue({data:{periodo:'2026-12'}});
  expect(await documentsService.comparacion('2026-12')).toEqual({periodo:'2026-12'});
  expect(api.get).toHaveBeenLastCalledWith('/rcv/comparacion',{params:{periodo:'2026-12'}});
});
