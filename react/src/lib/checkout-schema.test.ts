import { describe, expect, it } from 'vitest';
import { checkoutSchema } from './checkout-schema';

const valid = {
  name: 'Ana Silva',
  email: 'ana@norte.dev',
  cpf: '529.982.247-25',
  cep: '01310-100',
  street: 'Avenida Paulista',
  number: '1000',
  complement: '',
  neighborhood: 'Bela Vista',
  city: 'São Paulo',
  state: 'SP',
  payment: 'pix',
};

describe('schema zod do checkout', () => {
  it('aceita o pedido válido e aponta o CPF inválido', () => {
    expect(checkoutSchema.safeParse(valid).success).toBe(true);
    const invalid = checkoutSchema.safeParse({ ...valid, cpf: '111.111.111-11' });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues.some((issue) => issue.path[0] === 'cpf')).toBe(true);
    }
  });
});
