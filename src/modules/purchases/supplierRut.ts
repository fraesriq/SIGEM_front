import { validarRut } from '../../utils/validators';

/** El padrón admite cuerpos cortos; los ceros a la izquierda no cambian el módulo 11. */
export function validarRutProveedor(value: string): boolean {
  const match = /^(\d{1,8}|\d{1,2}\.\d{3}\.\d{3}|\d{1,3}\.\d{3})-?([\dkK])$/.exec(value.trim());
  if (!match) return false;
  const body = match[1].replace(/\./g, '');
  return Number(body) > 0 && validarRut(`${body.padStart(7, '0')}-${match[2]}`);
}
