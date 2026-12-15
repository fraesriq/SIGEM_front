// null indica stock insuficiente; una cadena vacía elimina la línea.
export function cantidadAlPulsar(actual: string, paso: number, stock: number): string | null {
  const disponibles = Math.round(stock * 1000);
  if (paso > 0 && disponibles <= 0) return null;
  const cambio = !actual && paso > 0 ? Math.min(1000, disponibles) : paso * 1000;
  const siguiente = Math.round(Number(actual) * 1000) + cambio;
  if (siguiente > disponibles) return null;
  return siguiente > 0 ? String(siguiente / 1000) : '';
}
