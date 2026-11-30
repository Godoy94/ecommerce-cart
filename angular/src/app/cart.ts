import { Injectable, computed, effect, signal } from '@angular/core';
import {
  addToCart,
  cartCount,
  cartSubtotal,
  cartsEqual,
  persistCart,
  readStoredCart,
  reconcileCart,
  removeFromCart,
  setCartQuantity,
} from './lib/cart';
import type { CartItem, Product } from './types';

@Injectable({ providedIn: 'root' })
export class Cart {
  readonly items = signal<CartItem[]>(readStoredCart());
  readonly open = signal(false);
  readonly notice = signal('');
  readonly count = computed(() => cartCount(this.items()));
  readonly subtotal = computed(() => cartSubtotal(this.items()));
  private timer = 0;

  constructor() {
    effect(() => {
      persistCart(this.items());
    });
  }

  private notify(message: string) {
    this.notice.set(message);
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      if (this.notice() === message) this.notice.set('');
    }, 3200);
  }

  add(product: Product, quantity = 1) {
    const next = addToCart(this.items(), product, quantity);
    if (next === this.items()) {
      this.notify(product.stock < 1 ? 'Produto esgotado.' : 'Quantidade máxima em estoque.');
    } else {
      this.items.set(next);
      this.notify(`${product.title} adicionado ao carrinho.`);
    }
    this.open.set(true);
  }

  remove(productId: number) {
    this.items.update((items) => removeFromCart(items, productId));
  }

  setQuantity(productId: number, quantity: number) {
    this.items.update((items) => setCartQuantity(items, productId, quantity));
  }

  clear() {
    this.items.set([]);
  }

  close() {
    this.open.set(false);
  }

  reconcile(products: Product[]) {
    const next = reconcileCart(this.items(), products);
    if (!cartsEqual(this.items(), next)) this.items.set(next);
  }
}
