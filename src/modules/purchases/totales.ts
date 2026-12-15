interface LineaCosto { cantidad: number; costoUnitario: number }
function entero(value: number, digits: number) {
  const [whole, fraction = ''] = String(value).split('.');
  return BigInt(whole + fraction.padEnd(digits, '0'));
}

export function totalesCompra(lineas: LineaCosto[]) {
  const cents = lineas.reduce((sum, line) =>
    sum + (entero(line.cantidad, 3) * entero(line.costoUnitario, 2) + 500n) / 1000n, 0n);
  const tax = (cents * 19n + 50n) / 100n;
  return { neto: Number(cents) / 100, iva: Number(tax) / 100, total: Number(cents + tax) / 100 };
}
