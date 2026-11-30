import { ref } from 'vue';
import { defineStore } from 'pinia';
import { loadCatalog } from '../lib/catalog';
import type { Product } from '../types';

export const useCatalogStore = defineStore('catalog', () => {
  const products = ref<Product[]>([]);
  const source = ref<'loading' | 'api' | 'fallback'>('loading');

  void loadCatalog().then((result) => {
    products.value = result.products;
    source.value = result.source;
  });

  return { products, source };
});
