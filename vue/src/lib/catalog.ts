import { fallbackRaw } from '../data/fallback';
import { usdToBrl } from './money';
import type { Product, RawProduct } from '../types';

export const CATEGORY_LABELS: Record<string, string> = {
  beauty: 'Beleza',
  fragrances: 'Fragrâncias',
  furniture: 'Móveis',
  groceries: 'Mercearia',
  'home-decoration': 'Decoração',
  'kitchen-accessories': 'Cozinha',
  laptops: 'Notebooks',
  'mens-shirts': 'Camisas',
  'mens-shoes': 'Calçados',
  'mens-watches': 'Relógios',
  'mobile-accessories': 'Acessórios',
};

export function categoryLabel(slug: string): string {
  return CATEGORY_LABELS[slug] ?? slug.replaceAll('-', ' ');
}

export type SortKey = 'destaque' | 'menor-preco' | 'maior-preco' | 'nome';

export function parseSort(value: string | null | undefined): SortKey {
  if (value === 'menor-preco' || value === 'maior-preco' || value === 'nome') return value;
  return 'destaque';
}

export function parseMoneyParam(value: string | null | undefined): number | null {
  if (!value?.trim()) return null;
  const amount = Number(value.replace(',', '.'));
  if (!Number.isFinite(amount) || amount < 0) return null;
  return amount;
}

export interface CatalogQuery {
  search: string;
  category: string;
  min: number | null;
  max: number | null;
  sort: SortKey;
}

export function filterProducts(products: Product[], query: CatalogQuery): Product[] {
  const term = query.search.trim().toLocaleLowerCase('pt-BR');
  const filtered = products.filter((product) => {
    if (query.category && product.category !== query.category) return false;
    if (query.min != null && product.price < query.min) return false;
    if (query.max != null && product.price > query.max) return false;
    if (!term) return true;
    const haystack =
      `${product.title} ${product.description} ${product.brand} ${categoryLabel(product.category)}`.toLocaleLowerCase(
        'pt-BR',
      );
    return haystack.includes(term);
  });

  const sorted = [...filtered];
  const byTitle = (left: Product, right: Product) => left.title.localeCompare(right.title, 'pt-BR');
  switch (query.sort) {
    case 'menor-preco':
      sorted.sort((left, right) => left.price - right.price || byTitle(left, right));
      break;
    case 'maior-preco':
      sorted.sort((left, right) => right.price - left.price || byTitle(left, right));
      break;
    case 'nome':
      sorted.sort(byTitle);
      break;
    default:
      sorted.sort((left, right) => right.rating - left.rating || byTitle(left, right));
  }
  return sorted;
}

export function categoriesIn(products: Product[]): string[] {
  return [...new Set(products.map((product) => product.category))].sort((left, right) =>
    categoryLabel(left).localeCompare(categoryLabel(right), 'pt-BR'),
  );
}

export function priceBounds(products: Product[]): { min: number; max: number } {
  if (products.length === 0) return { min: 0, max: 0 };
  let min = products[0].price;
  let max = products[0].price;
  for (const product of products) {
    if (product.price < min) min = product.price;
    if (product.price > max) max = product.price;
  }
  return { min, max };
}

export function productCountLabel(count: number): string {
  return count === 1 ? '1 produto' : `${count} produtos`;
}

export function normalizeProduct(raw: RawProduct): Product {
  const discount = Number(raw.discountPercentage) || 0;
  const price = usdToBrl(Number(raw.price) || 0);
  const original =
    discount > 0 && discount < 100 ? usdToBrl(Number(raw.price) / (1 - discount / 100)) : null;
  const images = (raw.images ?? []).filter(Boolean);
  const gallery = images.length > 0 ? images : raw.thumbnail ? [raw.thumbnail] : [];
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    category: raw.category,
    brand: raw.brand ?? '',
    price,
    compareAt: original != null && original > price ? original : null,
    discountPercentage: Math.max(0, Math.round(discount)),
    rating: Number(raw.rating) || 0,
    stock: Math.max(0, Math.floor(Number(raw.stock) || 0)),
    thumbnail: raw.thumbnail || gallery[0] || '',
    images: gallery,
  };
}

export interface CatalogResult {
  products: Product[];
  source: 'api' | 'fallback';
}

export async function loadCatalog(fetchImpl: typeof fetch = fetch): Promise<CatalogResult> {
  try {
    const response = await fetchImpl('https://dummyjson.com/products?limit=100', {
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const data = (await response.json()) as { products?: RawProduct[] };
    if (!data.products?.length) throw new Error('empty catalog');
    return { products: data.products.map((item) => normalizeProduct(item)), source: 'api' };
  } catch {
    return { products: fallbackRaw.map((item) => normalizeProduct(item)), source: 'fallback' };
  }
}
