import { computed, ref, watch } from 'vue';
import { defineStore } from 'pinia';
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
} from '../lib/cart';
import type { CartItem, Product } from '../types';

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>(readStoredCart());
  const open = ref(false);
  const notice = ref('');
  let timer = 0;

  watch(items, (value) => persistCart(value), { deep: true });

  const count = computed(() => cartCount(items.value));
  const subtotal = computed(() => cartSubtotal(items.value));

  function notify(message: string) {
    notice.value = message;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (notice.value === message) notice.value = '';
    }, 3200);
  }

  function add(product: Product, quantity = 1) {
    const next = addToCart(items.value, product, quantity);
    if (next === items.value) {
      notify(product.stock < 1 ? 'Produto esgotado.' : 'Quantidade máxima em estoque.');
    } else {
      items.value = next;
      notify(`${product.title} adicionado ao carrinho.`);
    }
    open.value = true;
  }

  function remove(productId: number) {
    items.value = removeFromCart(items.value, productId);
  }

  function setQuantity(productId: number, quantity: number) {
    items.value = setCartQuantity(items.value, productId, quantity);
  }

  function clear() {
    items.value = [];
  }

  function reconcile(products: Product[]) {
    const next = reconcileCart(items.value, products);
    if (!cartsEqual(items.value, next)) items.value = next;
  }

  function close() {
    open.value = false;
  }

  return { items, open, notice, count, subtotal, add, remove, setQuantity, clear, reconcile, close };
});
