import { vi } from 'vitest';

export const MASCARA = 'Essence Mascara Lash Princess';
export const SHIRT = 'Man Short Sleeve Shirt';
export const CHAIR = 'Cadeira Esgotada';

export const rawProducts = [
  {
    id: 1,
    title: MASCARA,
    description: 'Máscara volumosa',
    category: 'beauty',
    brand: 'Essence',
    price: 10,
    discountPercentage: 10,
    rating: 2.56,
    stock: 99,
    thumbnail: 'mascara.webp',
    images: ['mascara-1.webp', 'mascara-2.webp'],
  },
  {
    id: 86,
    title: SHIRT,
    description: 'Camisa leve',
    category: 'mens-shirts',
    brand: 'Casual Comfort',
    price: 20,
    discountPercentage: 0,
    rating: 4.2,
    stock: 2,
    thumbnail: 'shirt.webp',
    images: ['shirt.webp'],
  },
  {
    id: 99,
    title: CHAIR,
    description: 'Sem estoque',
    category: 'furniture',
    brand: 'Norte',
    price: 30,
    discountPercentage: 0,
    rating: 4.9,
    stock: 0,
    thumbnail: '',
    images: [],
  },
];

type CatalogMode = 'ok' | 'down' | 'wait';

const state: { mode: CatalogMode; resume: (() => void) | null } = {
  mode: 'ok',
  resume: null,
};

export function setCatalogMode(mode: CatalogMode) {
  state.mode = mode;
}

export function resumeCatalog() {
  const resume = state.resume;
  state.resume = null;
  resume?.();
}

function productResponse() {
  return {
    ok: true,
    json: async () => ({ products: rawProducts }),
  };
}

export function installShopFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('dummyjson.com')) {
        if (state.mode === 'down') return Promise.reject(new Error('offline'));
        if (state.mode === 'wait') {
          return new Promise((resolve) => {
            state.resume = () => resolve(productResponse());
          });
        }
        return Promise.resolve(productResponse());
      }
      if (url.includes('viacep.com.br/ws/01310100')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            logradouro: 'Avenida Paulista',
            bairro: 'Bela Vista',
            localidade: 'São Paulo',
            uf: 'SP',
          }),
        });
      }
      if (url.includes('viacep.com.br/ws/00000000')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ erro: true }),
        });
      }
      if (url.includes('viacep.com.br')) return Promise.reject(new Error('offline'));
      return Promise.reject(new Error(`fetch não esperado: ${url}`));
    }),
  );
}
