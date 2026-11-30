<script setup lang="ts">
import { computed, ref, watch, watchEffect } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { categoryLabel } from '../lib/catalog';
import { containerClass, eyebrowClass, pageTitleClass, primaryClass, textLinkClass } from '../lib/ui';
import { useCartStore } from '../stores/cart';
import { useCatalogStore } from '../stores/catalog';
import PriceTag from '../components/PriceTag.vue';
import ProductImage from '../components/ProductImage.vue';
import QuantityControl from '../components/QuantityControl.vue';
import RatingStars from '../components/RatingStars.vue';

const route = useRoute();
const catalog = useCatalogStore();
const cart = useCartStore();
const { products, source } = storeToRefs(catalog);
const productId = computed(() => Number(route.params.id));
const product = computed(() => products.value.find((item) => item.id === productId.value) ?? null);
const photo = ref(0);
const quantity = ref(1);

watch(productId, () => {
  photo.value = 0;
  quantity.value = 1;
});

watchEffect(() => {
  document.title = product.value ? `${product.value.title} — Norte` : 'Produto — Norte';
});

const photos = computed(() => {
  if (!product.value) return [];
  return product.value.images.length > 0 ? product.value.images : [product.value.thumbnail];
});
const selected = computed(() => photos.value[Math.min(photo.value, Math.max(photos.value.length - 1, 0))] ?? '');
const stockLabel = computed(() => {
  if (!product.value) return '';
  if (product.value.stock < 1) return 'Esgotado';
  if (product.value.stock < 8) return `Últimas ${product.value.stock} unidades`;
  return `${product.value.stock} em estoque`;
});

function changeQuantity(next: number) {
  const max = Math.max(product.value?.stock ?? 1, 1);
  quantity.value = Math.min(Math.max(1, next), max);
}
</script>

<template>
  <main v-if="!product && source === 'loading'" id="conteudo" tabindex="-1" :class="[containerClass, 'py-16 outline-none']">
    <p role="status">Carregando produto…</p>
  </main>
  <main v-else-if="!product" id="conteudo" tabindex="-1" :class="[containerClass, 'py-16 outline-none']">
    <p :class="eyebrowClass">Catálogo</p>
    <h1 :class="['mt-2', pageTitleClass]">Produto não encontrado</h1>
    <RouterLink to="/" :class="[textLinkClass, 'mt-6 inline-block']">Voltar ao mercado</RouterLink>
  </main>
  <main v-else id="conteudo" tabindex="-1" :class="[containerClass, 'py-8 outline-none sm:py-12']">
    <nav aria-label="Trilha" class="mb-6 text-sm text-mist">
      <RouterLink to="/" :class="textLinkClass">Início</RouterLink>
      <span aria-hidden="true"> / </span>
      <RouterLink :to="`/?categoria=${encodeURIComponent(product.category)}`" :class="textLinkClass">
        {{ categoryLabel(product.category) }}
      </RouterLink>
    </nav>
    <div class="grid items-start gap-8 lg:grid-cols-2">
      <div>
        <div class="overflow-hidden rounded-3xl border border-line bg-sand">
          <ProductImage :src="selected" :alt="product.title" eager class-name="aspect-square w-full object-contain p-6" />
        </div>
        <div v-if="photos.length > 1" class="mt-3 flex gap-2 overflow-x-auto" role="group" aria-label="Fotos do produto">
          <button
            v-for="(image, index) in photos"
            :key="image"
            type="button"
            :class="['h-16 w-16 shrink-0 overflow-hidden rounded-2xl border bg-sand', index === photo ? 'border-clay' : 'border-line']"
            :aria-label="`Foto ${index + 1} de ${photos.length}`"
            :aria-pressed="index === photo"
            @click="photo = index"
          >
            <ProductImage :src="image" alt="" class-name="h-full w-full object-contain p-1" />
          </button>
        </div>
      </div>
      <div>
        <p :class="eyebrowClass">
          {{ categoryLabel(product.category) }}<template v-if="product.brand"> · {{ product.brand }}</template>
        </p>
        <h1 :class="['mt-2', pageTitleClass]">{{ product.title }}</h1>
        <div class="mt-4">
          <RatingStars :value="product.rating" />
        </div>
        <div class="mt-4 text-lg">
          <PriceTag :price="product.price" :compare-at="product.compareAt" :discount="product.discountPercentage" />
        </div>
        <p class="mt-2 text-sm text-mist">{{ stockLabel }}</p>
        <p class="mt-6 max-w-prose text-sm leading-7 text-ink/90 sm:text-base">{{ product.description }}</p>
        <div class="mt-6 flex flex-wrap items-center gap-3">
          <QuantityControl
            :value="quantity"
            :max="Math.max(product.stock, 1)"
            :label="product.title"
            @change="changeQuantity"
          />
          <button type="button" :class="primaryClass" :disabled="product.stock < 1" @click="cart.add(product, quantity)">
            {{ product.stock < 1 ? 'Esgotado' : 'Adicionar ao carrinho' }}
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
