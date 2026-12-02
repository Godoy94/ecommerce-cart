import { describe, expect, it } from 'vitest';
import { formatBRL, formatWhen, usdToBrl } from './money';

describe('dinheiro e data', () => {
  it('converte dólar para real e formata em pt-BR', () => {
    expect(usdToBrl(10)).toBe(54);
    expect(usdToBrl(9.99)).toBe(53.95);
    expect(usdToBrl(0)).toBe(0);
    expect(formatBRL(54).replace(/\u00a0/g, ' ')).toBe('R$ 54,00');
    expect(formatBRL(108.5).replace(/\u00a0/g, ' ')).toBe('R$ 108,50');
  });

  it('devolve o texto original quando a data não existe', () => {
    expect(formatWhen('nao-e-data')).toBe('nao-e-data');
    const formatted = formatWhen('2026-03-01T12:00:00.000Z');
    expect(formatted).not.toBe('2026-03-01T12:00:00.000Z');
    expect(formatted.length).toBeGreaterThan(6);
  });
});
