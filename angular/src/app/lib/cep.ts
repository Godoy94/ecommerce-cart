import { isValidCep, onlyDigits } from './cpf';

export interface ViaCepAddress {
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

interface ViaCepPayload {
  erro?: boolean;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
}

export async function lookupCep(cep: string, fetchImpl: typeof fetch = fetch): Promise<ViaCepAddress> {
  const digits = onlyDigits(cep);
  if (!isValidCep(digits)) throw new Error('CEP inválido.');

  let response: Response;
  try {
    response = await fetchImpl(`https://viacep.com.br/ws/${digits}/json/`);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new Error('Não foi possível consultar o CEP.');
  }

  if (!response.ok) throw new Error('Não foi possível consultar o CEP.');
  const data = (await response.json()) as ViaCepPayload;
  if (data.erro) throw new Error('CEP não encontrado.');

  return {
    street: data.logradouro ?? '',
    neighborhood: data.bairro ?? '',
    city: data.localidade ?? '',
    state: (data.uf ?? '').toUpperCase(),
  };
}
