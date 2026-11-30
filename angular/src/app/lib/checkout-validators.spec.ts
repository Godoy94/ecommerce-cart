import { describe, expect, it } from 'vitest';
import { fieldValidator } from './checkout-validators';

describe('validadores do Reactive Forms', () => {
  it('reprova CPF inválido e aceita CPF válido', () => {
    const validate = fieldValidator('cpf');
    expect(validate({ value: '111.111.111-11' } as never)).toEqual({ message: 'CPF inválido.' });
    expect(validate({ value: '529.982.247-25' } as never)).toBeNull();
  });

  it('exige uma forma de pagamento', () => {
    const validate = fieldValidator('payment');
    expect(validate({ value: '' } as never)).toEqual({ message: 'Escolha uma forma de pagamento.' });
    expect(validate({ value: 'pix' } as never)).toBeNull();
    expect(validate({ value: 'boleto' } as never)).toBeNull();
  });

  it('exige UF com duas letras', () => {
    const validate = fieldValidator('state');
    expect(validate({ value: 'São' } as never)).toEqual({ message: 'Informe a UF.' });
    expect(validate({ value: 'SP' } as never)).toBeNull();
  });
});
