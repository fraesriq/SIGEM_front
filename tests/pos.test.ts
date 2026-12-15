import { expect, test, vi } from 'vitest';
import { api } from '../src/services/api';
import { salesService } from '../src/modules/sales/services/sales.service';
import { reportsService } from '../src/modules/reports/services/reports.service';

vi.mock('../src/services/api', () => ({ api: { post:vi.fn(), get:vi.fn() } }));

test.each(['EFECTIVO','TARJETA','TRANSFERENCIA'] as const)('POS usa los importes del servidor para %s', async medioPago => {
  const cash = medioPago === 'EFECTIVO';
  const lineas = [{productoId:3,cantidad:0.5}];
  const importes = {totalComercial:126,ajusteRedondeo:cash ? 4 : 0,montoCobrado:cash ? 130 : 126};
  vi.mocked(api.post).mockResolvedValueOnce({data:importes});
  expect(await salesService.calcular({medioPago,lineas})).toEqual(importes);
  expect(api.post).toHaveBeenLastCalledWith('/ventas/calculo',{medioPago,lineas});
  const body = {medioPago,lineas,montoCobroEsperado:importes.montoCobrado,totalComercialEsperado:126,...(cash && {recibido:200})};
  const response = {id:19,numero:'V-19',total:126,...importes,medioPago,recibido:cash ? 200 : null,vuelto:cash ? 70 : null};
  vi.mocked(api.post).mockResolvedValueOnce({data:response});
  expect(await salesService.createSale(body)).toEqual(response);
  expect(api.post).toHaveBeenLastCalledWith('/ventas',body);
  expect(api.get).not.toHaveBeenCalled();
});

test('el reporte lee importes persistidos sin recalcular ventas históricas', async () => {
  const row = {fecha:'2026-12-15',medioPago:'EFECTIVO',ventas:1,totalComercial:125.5,ajusteRedondeo:null,montoCobrado:null,evidencia:'HISTORICO'};
  vi.mocked(api.get).mockResolvedValueOnce({data:[row]});
  expect(await reportsService.resumenCobros('2026-12-15','2026-12-15')).toEqual([row]);
  expect(api.get).toHaveBeenCalledWith('/reportes/resumen-cobros',{params:{desde:'2026-12-15',hasta:'2026-12-15'}});
});
