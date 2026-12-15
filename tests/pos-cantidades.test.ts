import { expect, test } from 'vitest';
import { cantidadAlPulsar } from '../src/modules/sales/cantidades';

test('restar una unidad conserva la milésima restante', () => {
  expect(cantidadAlPulsar('1.001', -1, 5)).toBe('0.001');
});

test('permite agregar la última media unidad al carro vacío', () => {
  expect(cantidadAlPulsar('', 1, 0.5)).toBe('0.5');
});

test('un artículo agotado o un incremento superior al stock no se agrega', () => {
  expect(cantidadAlPulsar('', 1, 0)).toBeNull();
  expect(cantidadAlPulsar('1', 1, 1.5)).toBeNull();
});
