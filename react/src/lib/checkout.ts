import { isValidCep, isValidCpf } from './cpf';
import type { CheckoutInput } from '../types';

export const PAYMENT_METHODS = [
  { id: 'pix', label: 'Pix', hint: 'Confirmação imediata, sem cobrança' },
  { id: 'credito', label: 'Cartão de crédito', hint: 'Simulado, sem dados de cartão' },
  { id: 'debito', label: 'Cartão de débito', hint: 'Simulado, sem dados de cartão' },
  { id: 'boleto', label: 'Boleto', hint: 'Compensação apenas ilustrativa' },
] as const;

export const STATES = [
  ['AC', 'Acre'],
  ['AL', 'Alagoas'],
  ['AP', 'Amapá'],
  ['AM', 'Amazonas'],
  ['BA', 'Bahia'],
  ['CE', 'Ceará'],
  ['DF', 'Distrito Federal'],
  ['ES', 'Espírito Santo'],
  ['GO', 'Goiás'],
  ['MA', 'Maranhão'],
  ['MT', 'Mato Grosso'],
  ['MS', 'Mato Grosso do Sul'],
  ['MG', 'Minas Gerais'],
  ['PA', 'Pará'],
  ['PB', 'Paraíba'],
  ['PR', 'Paraná'],
  ['PE', 'Pernambuco'],
  ['PI', 'Piauí'],
  ['RJ', 'Rio de Janeiro'],
  ['RN', 'Rio Grande do Norte'],
  ['RS', 'Rio Grande do Sul'],
  ['RO', 'Rondônia'],
  ['RR', 'Roraima'],
  ['SC', 'Santa Catarina'],
  ['SP', 'São Paulo'],
  ['SE', 'Sergipe'],
  ['TO', 'Tocantins'],
] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME = /^[\p{L}][\p{L}\s'.-]*$/u;

export type CheckoutErrors = Partial<Record<keyof CheckoutInput, string>>;

export const emptyCheckout: CheckoutInput = {
  name: '',
  email: '',
  cpf: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
  payment: '',
};

export function paymentLabel(id: string): string {
  return PAYMENT_METHODS.find((method) => method.id === id)?.label ?? id;
}

export function validateCheckout(input: CheckoutInput): CheckoutErrors {
  const errors: CheckoutErrors = {};
  const name = input.name.trim();
  if (name.length < 3) errors.name = 'Informe seu nome.';
  else if (!NAME.test(name)) errors.name = 'Use apenas letras no nome.';

  const email = input.email.trim();
  if (!email) errors.email = 'Informe seu e-mail.';
  else if (!EMAIL.test(email)) errors.email = 'E-mail inválido.';

  if (!input.cpf.trim()) errors.cpf = 'Informe seu CPF.';
  else if (!isValidCpf(input.cpf)) errors.cpf = 'CPF inválido.';

  if (!input.cep.trim()) errors.cep = 'Informe o CEP.';
  else if (!isValidCep(input.cep)) errors.cep = 'CEP inválido.';

  if (input.street.trim().length < 2) errors.street = 'Informe o logradouro.';
  if (!input.number.trim()) errors.number = 'Informe o número.';
  if (input.neighborhood.trim().length < 2) errors.neighborhood = 'Informe o bairro.';
  if (input.city.trim().length < 2) errors.city = 'Informe a cidade.';
  if (!/^[A-Za-z]{2}$/.test(input.state.trim())) errors.state = 'Informe a UF.';

  if (!PAYMENT_METHODS.some((method) => method.id === input.payment)) {
    errors.payment = 'Escolha uma forma de pagamento.';
  }

  return errors;
}
