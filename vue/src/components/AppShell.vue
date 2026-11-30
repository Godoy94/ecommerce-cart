<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { watch } from 'vue';
import { useCartStore } from '../stores/cart';
import { useCatalogStore } from '../stores/catalog';
import AppFooter from './AppFooter.vue';
import AppHeader from './AppHeader.vue';
import CartDrawer from './CartDrawer.vue';

const catalog = useCatalogStore();
const cart = useCartStore();
const { products } = storeToRefs(catalog);
const { notice } = storeToRefs(cart);

watch(products, (list) => {
  if (list.length > 0) cart.reconcile(list);
});
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a
      href="#conteudo"
      class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
    >
      Ir para o conteúdo
    </a>
    <div class="bg-ink text-paper">
      <p class="px-4 py-2 text-center text-xs tracking-wide sm:text-sm">
        Vitrine de demonstração · pagamento simulado, sem cobrança
      </p>
    </div>
    <AppHeader />
    <div class="flex-1">
      <RouterView />
    </div>
    <AppFooter />
    <CartDrawer />
    <div v-if="notice" class="pointer-events-none fixed inset-x-0 top-20 z-40 flex justify-center px-4">
      <p role="status" class="max-w-md rounded-full bg-ink px-4 py-2 text-center text-sm text-paper shadow-lg">
        {{ notice }}
      </p>
    </div>
  </div>
</template>
