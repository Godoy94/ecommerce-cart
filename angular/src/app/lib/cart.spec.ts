import { beforeEach, describe, expect, it } from 'vitest';
import {
  addToCart,
  cartCount,
  cartSubtotal,
  CART_STORAGE_KEY,
  parseStoredCart,
  persistCart,
  readStoredCart,
  reconcileCart,
  removeFromCart,
  setCartQuantity,
} from './cart';
import type { CartItem, Product } from '../types';

function product(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    title: 'Cadeira Palha',
    description: 'Cadeira de madeira e palha',
    category: 'furniture',
    brand: 'Norte',
    price: 540,
    compareAt: null,
    discountPercentage: 0,
    rating: 4.5,
    stock: 5,
    thumbnail: 'cadeira.webp',
    images: ['cadeira.webp'],
    ...overrides,
  };
}

beforeEach(() => {
  const memory = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => memory.set(key, value),
      removeItem: (key: string) => memory.delete(key),
      clear: () => memory.clear(),
    },
  });
});

describe('carrinho', () => {
  it('começa vazio', () => {
    const items: CartItem[] = [];
    expect(cartCount(items)).toBe(0);
    expect(cartSubtotal(items)).toBe(0);
  });

  it('adiciona produto e soma a quantidade quando ele já está no carrinho', () => {
    const chair = product();
    const once = addToCart([], chair, 1);
    const twice = addToCart(once, chair, 2);
    expect(twice).toEqual([
      {
        productId: 1,
        title: 'Cadeira Palha',
        price: 540,
        thumbnail: 'cadeira.webp',
        stock: 5,
        quantity: 3,
      },
    ]);
    expect(cartCount(twice)).toBe(3);
    expect(cartSubtotal(twice)).toBe(1620);
  });

  it('não ultrapassa o estoque e ignora produto esgotado', () => {
    const limited = product({ stock: 2 });
    expect(addToCart([], limited, 5)[0]?.quantity).toBe(2);
    expect(addToCart([], product({ stock: 0 }), 1)).toEqual([]);
    const full = addToCart([], limited, 2);
    expect(addToCart(full, limited, 1)).toBe(full);
  });

  it('remove item e zera a quantidade quando ela chega a zero', () => {
    const items = addToCart([], product(), 2);
    expect(removeFromCart(items, 1)).toEqual([]);
    expect(setCartQuantity(items, 1, 0)).toEqual([]);
  });

  it('altera a quantidade e limita ao estoque gravado no item', () => {
    const items = addToCart([], product({ stock: 4 }), 1);
    expect(setCartQuantity(items, 1, 3)[0]?.quantity).toBe(3);
    expect(setCartQuantity(items, 1, 9)[0]?.quantity).toBe(4);
  });

  it('soma o subtotal de itens diferentes', () => {
    const items = [
      ...addToCart([], product({ id: 1, price: 10.1 }), 2),
      ...addToCart([], product({ id: 2, title: 'Mesa', price: 20.5 }), 1),
    ];
    expect(cartSubtotal(items)).toBe(40.7);
    expect(cartCount(items)).toBe(3);
  });

  it('ignora JSON inválido e descarta itens malformados', () => {
    expect(parseStoredCart(null)).toEqual([]);
    expect(parseStoredCart('{')).toEqual([]);
    expect(parseStoredCart('{"no":"array"}')).toEqual([]);
    expect(parseStoredCart('[{"productId":1,"quantity":0}]')).toEqual([]);
  });

  it('grava e relê o carrinho no localStorage', () => {
    const items = addToCart([], product(), 2);
    persistCart(items);
    expect(localStorage.getItem(CART_STORAGE_KEY)).toContain('"quantity":2');
    expect(readStoredCart()).toEqual(items);
  });

  it('reconcilia preço e estoque com o catálogo atual', () => {
    const stored = addToCart([], product({ price: 10, stock: 5 }), 4);
    const next = reconcileCart(stored, [product({ price: 99, stock: 2 })]);
    expect(next).toEqual([
      {
        productId: 1,
        title: 'Cadeira Palha',
        price: 99,
        thumbnail: 'cadeira.webp',
        stock: 2,
        quantity: 2,
      },
    ]);
    expect(reconcileCart(stored, [])).toBe(stored);
    expect(reconcileCart(stored, [product({ stock: 0 })])).toEqual([]);
  });
});
