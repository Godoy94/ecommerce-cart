<script setup lang="ts">
import { categoryLabel } from '../lib/catalog';
import { primaryClass } from '../lib/ui';
import { useCartStore } from '../stores/cart';
import type { Product } from '../types';
import PriceTag from './PriceTag.vue';
import ProductImage from './ProductImage.vue';
import RatingStars from './RatingStars.vue';

defineProps<{ product: Product }>();
const cart = useCartStore();
</script>

<template>
  <article class="flex flex-col overflow-hidden rounded-3xl border border-line bg-card transition motion-safe:hover:-translate-y-0.5 motion-safe:hover:border-ink/30">
    <RouterLink :to="`/produto/${product.id}`" class="flex flex-1 flex-col">
      <div class="relative aspect-square bg-sand">
        <ProductImage :src="product.thumbnail" alt="" class-name="h-full w-full object-contain p-4" />
        <span
          v-if="product.discountPercentage > 0"
          class="absolute top-3 left-3 rounded-full bg-ink px-2 py-1 text-xs font-medium text-paper"
        >
          −{{ product.discountPercentage }}%
        </span>
      </div>
      <div class="flex flex-1 flex-col gap-2 p-4">
        <p class="text-[0.68rem] font-semibold tracking-[0.16em] text-mist uppercase">
          {{ categoryLabel(product.category) }}<template v-if="product.brand"> · {{ product.brand }}</template>
        </p>
        <h2 class="line-clamp-2 font-display text-xl leading-tight">{{ product.title }}</h2>
        <RatingStars :value="product.rating" />
        <PriceTag :price="product.price" :compare-at="product.compareAt" :discount="0" />
      </div>
    </RouterLink>
    <div class="px-4 pb-4">
      <button type="button" :class="[primaryClass, 'w-full']" :disabled="product.stock < 1" @click="cart.add(product, 1)">
        {{ product.stock < 1 ? 'Esgotado' : 'Adicionar' }}
      </button>
    </div>
  </article>
</template>
