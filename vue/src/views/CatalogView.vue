<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import {
  categoriesIn,
  filterProducts,
  parseMoneyParam,
  parseSort,
  priceBounds,
  productCountLabel,
} from '../lib/catalog';
import { containerClass, eyebrowClass, inputClass, pageTitleClass } from '../lib/ui';
import { useCatalogStore } from '../stores/catalog';
import CatalogFilters from '../components/CatalogFilters.vue';
import ProductCard from '../components/ProductCard.vue';

const route = useRoute();
const router = useRouter();
const catalog = useCatalogStore();
const { products, source } = storeToRefs(catalog);

watchEffect(() => {
  document.title = 'Norte — mercado';
});

const search = computed(() => String(route.query.q ?? ''));
const category = computed(() => String(route.query.categoria ?? ''));
const minRaw = computed(() => String(route.query.min ?? ''));
const maxRaw = computed(() => String(route.query.max ?? ''));
const sort = computed(() => parseSort(typeof route.query.ordem === 'string' ? route.query.ordem : null));
const categories = computed(() => categoriesIn(products.value));
const bounds = computed(() => priceBounds(products.value));
const visible = computed(() =>
  filterProducts(products.value, {
    search: search.value,
    category: category.value,
    min: parseMoneyParam(minRaw.value),
    max: parseMoneyParam(maxRaw.value),
    sort: sort.value,
  }),
);

function update(partial: Record<string, string>) {
  const next: Record<string, string> = {};
  for (const [key, value] of Object.entries(route.query)) {
    if (typeof value === 'string') next[key] = value;
  }
  for (const [key, value] of Object.entries(partial)) {
    if (!value) delete next[key];
    else next[key] = value;
  }
  void router.replace({ query: next });
}
</script>

<template>
  <main id="conteudo" tabindex="-1" :class="[containerClass, 'py-8 outline-none sm:py-12']">
    <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div class="max-w-2xl">
        <p :class="eyebrowClass">Coleção</p>
        <h1 :class="['mt-2', pageTitleClass]">O mercado</h1>
        <p class="mt-4 max-w-xl text-sm leading-6 text-mist sm:text-base">
          Beleza, casa, despensa e eletrônicos de um catálogo público. Os preços estão em reais, convertidos para esta vitrine (US$ × 5,40).
        </p>
      </div>
      <label class="block w-full text-sm sm:w-56" for="ordem">
        <span class="mb-1 block text-mist">Ordenar</span>
        <select
          id="ordem"
          :class="inputClass(false)"
          :value="sort"
          @change="update({ ordem: ($event.target as HTMLSelectElement).value === 'destaque' ? '' : ($event.target as HTMLSelectElement).value })"
        >
          <option value="destaque">Destaques</option>
          <option value="menor-preco">Menor preço</option>
          <option value="maior-preco">Maior preço</option>
          <option value="nome">Nome</option>
        </select>
      </label>
    </div>

    <p v-if="source === 'fallback'" class="mt-6 rounded-2xl border border-line bg-clay-soft px-4 py-3 text-sm" role="status">
      A API pública não respondeu. Você está vendo o catálogo reservado neste projeto.
    </p>

    <div class="mt-8 grid items-start gap-6 lg:grid-cols-[17rem_1fr]">
      <aside class="lg:sticky lg:top-28">
        <CatalogFilters
          :categories="categories"
          :category="category"
          :min="minRaw"
          :max="maxRaw"
          :bounds="bounds"
          @category="update({ categoria: $event })"
          @min="update({ min: $event })"
          @max="update({ max: $event })"
          @clear="update({ categoria: '', min: '', max: '' })"
        />
      </aside>
      <section aria-labelledby="resultado-titulo">
        <div class="mb-4 flex items-baseline justify-between gap-3">
          <h2 id="resultado-titulo" class="sr-only">Produtos</h2>
          <p class="text-sm text-mist" aria-live="polite">
            {{ source === 'loading' ? 'Carregando produtos…' : productCountLabel(visible.length) }}
          </p>
        </div>
        <div v-if="source === 'loading'" class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
          <div v-for="index in 6" :key="index" class="overflow-hidden rounded-3xl border border-line bg-card">
            <div class="aspect-square animate-pulse bg-sand" />
            <div class="space-y-2 p-4">
              <div class="h-3 w-20 rounded-full bg-sand" />
              <div class="h-5 w-3/4 rounded-full bg-sand" />
              <div class="h-4 w-1/2 rounded-full bg-sand" />
            </div>
          </div>
        </div>
        <div v-else-if="visible.length === 0" class="rounded-3xl border border-dashed border-line px-6 py-16 text-center">
          <p class="font-display text-3xl">Nenhum produto</p>
          <p class="mt-2 text-sm text-mist">Tente outro termo, categoria ou faixa de preço.</p>
          <button type="button" class="mt-4 text-sm font-medium underline" @click="router.replace({ query: {} })">
            Limpar busca e filtros
          </button>
        </div>
        <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <ProductCard v-for="product in visible" :key="product.id" :product="product" />
        </div>
      </section>
    </div>
  </main>
</template>
