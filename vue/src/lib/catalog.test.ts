import { describe, expect, it } from 'vitest';
import {
  categoryLabel,
  filterProducts,
  loadCatalog,
  normalizeProduct,
  parseMoneyParam,
  parseSort,
  priceBounds,
  productCountLabel,
} from './catalog';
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

  it('interpreta ordenação, preços e rótulos fora do padrão', () => {
    expect(parseSort('menor-preco')).toBe('menor-preco');
    expect(parseSort('qualquer')).toBe('destaque');
    expect(parseSort(null)).toBe('destaque');
    expect(parseMoneyParam('')).toBeNull();
    expect(parseMoneyParam('  ')).toBeNull();
    expect(parseMoneyParam('-1')).toBeNull();
    expect(parseMoneyParam('10,5')).toBe(10.5);
    expect(parseMoneyParam('abc')).toBeNull();
    expect(categoryLabel('beauty')).toBe('Beleza');
    expect(categoryLabel('nao-existe')).toBe('nao existe');
    expect(productCountLabel(1)).toBe('1 produto');
    expect(productCountLabel(0)).toBe('0 produtos');
    expect(priceBounds([])).toEqual({ min: 0, max: 0 });
  });

  it('desempata preço e nota iguais pelo nome', () => {
    const tied = [
      product({ id: 1, title: 'Zebra', price: 10, rating: 3 }),
      product({ id: 2, title: 'Anta', price: 10, rating: 3 }),
    ];
    const query = { search: '', category: '', min: null, max: null, sort: 'menor-preco' as const };
    expect(filterProducts(tied, query).map((item) => item.title)).toEqual(['Anta', 'Zebra']);
    expect(filterProducts(tied, { ...query, sort: 'destaque' }).map((item) => item.title)).toEqual(['Anta', 'Zebra']);
  });

  it('normaliza estoque, desconto e imagens ausentes', () => {
    const normalized = normalizeProduct({
      id: 4,
      title: 'Mesa',
      description: 'Mesa',
      category: 'furniture',
      brand: '',
      price: 0,
      discountPercentage: 120,
      rating: Number.NaN,
      stock: -3,
      thumbnail: '',
      images: [],
    });
    expect(normalized.stock).toBe(0);
    expect(normalized.price).toBe(0);
    expect(normalized.rating).toBe(0);
    expect(normalized.images).toEqual([]);
    expect(normalized.compareAt).toBeNull();
    expect(normalized.discountPercentage).toBe(120);
  });

  it('cai no catálogo local quando a resposta vem vazia ou com erro', async () => {
    const empty = await loadCatalog((async () =>
      ({ ok: true, json: async () => ({ products: [] }) })) as unknown as typeof fetch);
    expect(empty.source).toBe('fallback');
    const status = await loadCatalog((async () => ({ ok: false, status: 500 })) as unknown as typeof fetch);
    expect(status.source).toBe('fallback');
  });
});
