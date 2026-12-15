import {expect,test,vi} from 'vitest';
import {api} from '../src/services/api';
import {purchasesService} from '../src/modules/purchases/services/purchases.service';
import {adminService} from '../src/modules/admin/services/admin.service';
import {alertsService} from '../src/modules/alerts/services/alerts.service';
import {navItems} from '../src/router/navItems';
vi.mock('../src/services/api',()=>({api:{get:vi.fn(),post:vi.fn(),put:vi.fn()}}));

test('una liquidación completa solo envía el medio elegido y conserva la lectura de obligaciones',async()=>{
  vi.mocked(api.get).mockResolvedValue({data:[]}); vi.mocked(api.post).mockResolvedValue({data:{estado:'PAGADA',saldo:0}});
  expect(await purchasesService.getPorPagar()).toEqual([]);
  expect(api.get).toHaveBeenCalledWith('/cuentas-por-pagar');
  expect(await purchasesService.liquidar(17,'TRANSFERENCIA')).toEqual({estado:'PAGADA',saldo:0});
  expect(api.post).toHaveBeenCalledWith('/cuentas-por-pagar/17/pago',{medioPago:'TRANSFERENCIA'});
  await purchasesService.liquidar(18);
  expect(api.post).toHaveBeenLastCalledWith('/cuentas-por-pagar/18/pago',{});
});
test('la ficha del negocio usa una ruta acotada y conserva un plazo cero',async()=>{
  const ficha={razonSocial:'Almacén',nombreFantasia:'',direccion:'Calle 1',diasAlertaVencimiento:0};
  vi.mocked(api.get).mockResolvedValue({data:ficha}); vi.mocked(api.put).mockResolvedValue({data:ficha});
  expect(await adminService.getConfiguracion()).toEqual(ficha);
  expect(api.get).toHaveBeenCalledWith('/configuracion-negocio');
  expect(await adminService.guardarConfiguracion(ficha)).toEqual(ficha);
  expect(api.put).toHaveBeenCalledWith('/configuracion-negocio',ficha);
});
test('las alertas requieren consulta de inventario y conservan el contrato de lectura',async()=>{
  expect(navItems.find(n=>n.to==='/alertas')?.permiso).toBe('inventario:ver');
  vi.mocked(api.get).mockResolvedValue({data:[]}); expect(await alertsService.getAll()).toEqual([]);
  expect(api.get).toHaveBeenCalledWith('/alertas');
});
