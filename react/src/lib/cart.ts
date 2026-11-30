import type { CartItem, Product } from '../types';

export const CART_STORAGE_KEY = 'norte.cart.v1';

function toCartItem(product: Product, quantity: number): CartItem {
  return {
    productId: product.id,
    title: product.title,
    price: product.price,
    thumbnail: product.thumbnail,
    stock: product.stock,
    quantity,
  };
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<CartItem>;
  return (
    typeof item.productId === 'number' &&
    typeof item.title === 'string' &&
    typeof item.price === 'number' &&
    typeof item.thumbnail === 'string' &&
    typeof item.stock === 'number' &&
    typeof item.quantity === 'number' &&
    item.quantity > 0 &&
    item.stock >= 0
  );
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return Math.round(total * 100) / 100;
}

export function addToCart(items: CartItem[], product: Product, quantity = 1): CartItem[] {
  const amount = Math.floor(quantity);
  if (amount < 1 || product.stock < 1) return items;

  const index = items.findIndex((item) => item.productId === product.id);
  if (index === -1) {
    return [...items, toCartItem(product, Math.min(amount, product.stock))];
  }

  const current = items[index];
  const nextItem = toCartItem(product, Math.min(current.quantity + amount, product.stock));
  if (
    nextItem.quantity === current.quantity &&
    nextItem.price === current.price &&
    nextItem.stock === current.stock &&
    nextItem.title === current.title &&
    nextItem.thumbnail === current.thumbnail
  ) {
    return items;
  }

  return items.map((item, itemIndex) => (itemIndex === index ? nextItem : item));
}

export function removeFromCart(items: CartItem[], productId: number): CartItem[] {
  return items.filter((item) => item.productId !== productId);
}

export function setCartQuantity(items: CartItem[], productId: number, quantity: number): CartItem[] {
  const amount = Math.floor(quantity);
  if (amount < 1) return removeFromCart(items, productId);
  return items.map((item) =>
    item.productId === productId ? { ...item, quantity: Math.min(amount, item.stock) } : item,
  );
}

export function cartsEqual(left: CartItem[], right: CartItem[]): boolean {
  if (left.length !== right.length) return false;
  return left.every((item, index) => {
    const other = right[index];
    return (
      item.productId === other.productId &&
      item.quantity === other.quantity &&
      item.price === other.price &&
      item.stock === other.stock &&
      item.title === other.title &&
      item.thumbnail === other.thumbnail
    );
  });
}

export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isCartItem);
  } catch {
    return [];
  }
}

export function readStoredCart(): CartItem[] {
  if (typeof localStorage === 'undefined') return [];
  return parseStoredCart(localStorage.getItem(CART_STORAGE_KEY));
}

export function persistCart(items: CartItem[]): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function reconcileCart(items: CartItem[], products: Product[]): CartItem[] {
  if (products.length === 0) return items;
  const byId = new Map(products.map((product) => [product.id, product]));
  const next: CartItem[] = [];
  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product || product.stock < 1) continue;
    next.push(toCartItem(product, Math.min(item.quantity, product.stock)));
  }
  return next;
}
