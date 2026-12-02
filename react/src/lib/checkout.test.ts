import { describe, expect, it } from 'vitest';
import { isValidCep, isValidCpf, maskCep, maskCpf } from './cpf';
import { lookupCep } from './cep';
import { emptyCheckout, paymentLabel, validateCheckout } from './checkout';
import type { CheckoutInput } from '../types';

const valid: CheckoutInput = {
  name: 'Ana Silva',
  email: 'ana@norte.dev',
  cpf: '529.982.247-25',
  cep: '01310-100',
  street: 'Avenida Paulista',
  number: '1000',
  complement: 'cj 11',
  neighborhood: 'Bela Vista',
  city: 'São Paulo',
  state: 'SP',
  payment: 'pix',
};

describe('validação do checkout', () => {
  it('aceita um formulário completo', () => {
    expect(validateCheckout(valid)).toEqual({});
    expect(validateCheckout({ ...valid, name: 'José Álvares', complement: '' })).toEqual({});
  });

  it('valida CPF com e sem máscara', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('52998224725')).toBe(true);
    expect(isValidCpf('529.982.247-24')).toBe(false);
    expect(isValidCpf('111.111.111-11')).toBe(false);
    expect(isValidCpf('123')).toBe(false);
    expect(maskCpf('52998224725')).toBe('529.982.247-25');
  });

  it('exige nome, e-mail, CPF e pagamento', () => {
    expect(validateCheckout({ ...valid, name: 'Al' }).name).toBe('Informe seu nome.');
    expect(validateCheckout({ ...valid, name: 'Ana 2' }).name).toBe('Use apenas letras no nome.');
    expect(validateCheckout({ ...valid, email: '' }).email).toBe('Informe seu e-mail.');
    expect(validateCheckout({ ...valid, email: 'ana@' }).email).toBe('E-mail inválido.');
    expect(validateCheckout({ ...valid, email: 'ana@norte.dev' }).email).toBeUndefined();
    expect(validateCheckout({ ...valid, cpf: '' }).cpf).toBe('Informe seu CPF.');
    expect(validateCheckout({ ...valid, cpf: '111.111.111-11' }).cpf).toBe('CPF inválido.');
    expect(validateCheckout({ ...valid, payment: '' }).payment).toBe('Escolha uma forma de pagamento.');
    expect(validateCheckout({ ...valid, payment: 'dinheiro' }).payment).toBe(
      'Escolha uma forma de pagamento.',
    );
  });

  it('valida CEP e endereço', () => {
    expect(isValidCep('01310-100')).toBe(true);
    expect(isValidCep('01310100')).toBe(true);
    expect(isValidCep('0131')).toBe(false);
    expect(maskCep('01310100')).toBe('01310-100');
    expect(validateCheckout({ ...valid, cep: '123' }).cep).toBe('CEP inválido.');
    expect(validateCheckout({ ...valid, street: 'R' }).street).toBe('Informe o logradouro.');
    expect(validateCheckout({ ...valid, number: '  ' }).number).toBe('Informe o número.');
    expect(validateCheckout({ ...valid, number: 's/n' }).number).toBeUndefined();
    expect(validateCheckout({ ...valid, neighborhood: 'B' }).neighborhood).toBe('Informe o bairro.');
    expect(validateCheckout({ ...valid, city: '' }).city).toBe('Informe a cidade.');
    expect(validateCheckout({ ...valid, state: 'São' }).state).toBe('Informe a UF.');
    expect(validateCheckout({ ...valid, state: 'sp' }).state).toBeUndefined();
  });

  it('não acusa erro de complemento vazio', () => {
    expect(validateCheckout({ ...emptyCheckout, complement: '' }).complement).toBeUndefined();
  });

  it('consulta o ViaCEP e trata CEP inexistente', async () => {
    const ok = await lookupCep('01310100', (async () =>
      ({
        ok: true,
        json: async () => ({
          logradouro: 'Avenida Paulista',
          bairro: 'Bela Vista',
          localidade: 'São Paulo',
          uf: 'sp',
        }),
      })) as unknown as typeof fetch);
    expect(ok).toEqual({
      street: 'Avenida Paulista',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
    });

    await expect(
      lookupCep('00000000', (async () =>
        ({
          ok: true,
          json: async () => ({ erro: true }),
        })) as unknown as typeof fetch),
    ).rejects.toThrow('CEP não encontrado.');

    await expect(lookupCep('123', (async () => ({ ok: true })) as unknown as typeof fetch)).rejects.toThrow(
      'CEP inválido.',
    );
  });

  it('explica falha de rede e reconhece o pagamento', async () => {
    await expect(lookupCep('01310100', (async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch)).rejects.toThrow('Não foi possível consultar o CEP.');
    await expect(
      lookupCep('01310100', (async () => ({ ok: false })) as unknown as typeof fetch),
    ).rejects.toThrow('Não foi possível consultar o CEP.');
    const abort = new DOMException('abortado', 'AbortError');
    await expect(lookupCep('01310100', (async () => {
      throw abort;
    }) as unknown as typeof fetch)).rejects.toBe(abort);
    expect(paymentLabel('pix')).toBe('Pix');
    expect(paymentLabel('dinheiro')).toBe('dinheiro');
  });
});
