import {expect,test,vi} from 'vitest';
import {api} from '../src/services/api';
import {reportsService} from '../src/modules/reports/services/reports.service';
import {dashboardService} from '../src/modules/dashboard/services/dashboard.service';
import {downloadBlob} from '../src/utils/downloadBlob';
vi.mock('../src/services/api',()=>({api:{get:vi.fn()}}));
vi.mock('../src/utils/downloadBlob',()=>({downloadBlob:vi.fn()}));

test('el panel solicita el período seleccionado',async()=>{
  vi.mocked(api.get).mockResolvedValue({data:{}});
  await dashboardService.get('2040-02');
  expect(api.get).toHaveBeenLastCalledWith('/dashboard',{params:{periodo:'2040-02'}});
});
test('las consultas y descargas usan el mismo recurso y filtro, sin generar archivos en el navegador',async()=>{
  const rango={desde:'2040-02-01',hasta:'2040-02-29'};
  const tabla={columnas:['Fecha'],filas:[]};
  vi.mocked(api.get).mockResolvedValue({data:tabla});
  expect(await reportsService.consultar('ventas',rango)).toEqual(tabla);
  expect(api.get).toHaveBeenLastCalledWith('/reportes/ventas',{params:rango});
  const blob=new Blob(['Fecha\r\n']);
  vi.mocked(api.get).mockResolvedValue({data:blob});
  await reportsService.descargar('tributario',{periodo:'2040-02'});
  expect(api.get).toHaveBeenLastCalledWith('/exportacion-contable',{params:{periodo:'2040-02',formato:'csv'},responseType:'blob'});
  expect(downloadBlob).toHaveBeenCalledWith(blob,'tributario-2040-02.csv');
});
