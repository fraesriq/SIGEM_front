import { api } from '../../../services/api';
import type { BitacoraItem, NuevoUsuario, ParametroEmpresa, RolPermisos, UsuarioAdmin } from '../types/admin.types';

export const adminService = {
  getUsuarios: async () => (await api.get<UsuarioAdmin[]>('/usuarios')).data,
  // POST /usuarios
  createUsuario: async (body: NuevoUsuario) => (await api.post<{ id: number }>('/usuarios', body)).data,
  updateUsuario: async (id: number, { nombre, email, rol }: Omit<NuevoUsuario, 'password'>) =>
    (await api.patch<{ ok: boolean }>(`/usuarios/${id}`, { nombre, email, rol })).data,
  // PATCH /usuarios/:id { activo }
  setActivo: async (id: number, activo: false) => (await api.patch<{ ok: boolean }>(`/usuarios/${id}`, { activo })).data,
  // POST /usuarios/:id/desbloquear
  desbloquear: async (id: number) => (await api.post<{ ok: boolean }>(`/usuarios/${id}/desbloquear`)).data,
  getRolesPermisos: async () => (await api.get<RolPermisos[]>('/roles-permisos')).data,
  getBitacora: async () => (await api.get<BitacoraItem[]>('/bitacora')).data,
  getParametros: async () => (await api.get<ParametroEmpresa[]>('/parametros')).data,
  // PUT /parametros [{clave, valor}]
  saveParametros: async (body: ParametroEmpresa[]) => (await api.put<{ ok: boolean }>('/parametros', body)).data,
};
