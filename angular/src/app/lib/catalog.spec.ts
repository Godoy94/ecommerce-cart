import { describe, expect, it } from 'vitest';
import { filterProducts, loadCatalog } from './catalog';
import type { Product } from '../types';

function product(overrides: Partial<Product>): Product {
  return {
    id: 1,
    title: 'Cadeira',
    description: 'Peça',
    category: 'furniture',
    brand: 'Norte',
    price: 100,
    compareAt: null,
    discountPercentage: 0,
    rating: 4,
    stock: 3,
    thumbnail: 'a.webp',
    images: ['a.webp'],
    ...overrides,
  };
}

describe('catálogo', () => {
  it('filtra por texto, categoria e preço e ordena', () => {
    const products = [
      product({ id: 1, category: 'beauty', price: 30, title: 'Batom', rating: 2 }),
      product({ id: 2, category: 'furniture', price: 10, title: 'Mesa', rating: 5 }),
      product({ id: 3, category: 'furniture', price: 80, title: 'Cama de palha', rating: 4 }),
    ];

    expect(
      filterProducts(products, {
        search: 'palha',
        category: 'furniture',
        min: 20,
        max: null,
        sort: 'menor-preco',
      }).map((item) => item.id),
    ).toEqual([3]);

    expect(
      filterProducts(products, {
        search: '',
        category: '',
        min: null,
        max: 30,
        sort: 'nome',
      }).map((item) => item.title),
    ).toEqual(['Batom', 'Mesa']);
  });

  it('converte o preço da API para reais', async () => {
    const result = await loadCatalog((async () =>
      ({
        ok: true,
        json: async () => ({
          products: [
            {
              id: 7,
              title: 'Mesa',
              description: 'Mesa',
              category: 'furniture',
              brand: 'Oficina',
              price: 10,
              discountPercentage: 10,
              rating: 4,
              stock: 3,
              thumbnail: 'm.webp',
              images: [],
            },
          ],
        }),
      })) as unknown as typeof fetch);

    expect(result.source).toBe('api');
    expect(result.products[0]?.price).toBe(54);
    expect(result.products[0]?.compareAt).toBeGreaterThan(54);
  });

  it('usa o catálogo local quando a API falha', async () => {
    const result = await loadCatalog((async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch);
    expect(result.source).toBe('fallback');
    expect(result.products.length).toBeGreaterThan(20);
    expect(result.products[0]?.price).toBeGreaterThan(0);
  });
});
