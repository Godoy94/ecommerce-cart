<script setup lang="ts">
import { formatBRL } from '../lib/money';

defineProps<{
  price: number;
  compareAt: number | null;
  discount?: number;
}>();
</script>

<template>
  <p class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
    <template v-if="compareAt != null">
      <span class="sr-only">De </span>
      <s class="text-sm text-mist">{{ formatBRL(compareAt) }}</s>
      <span class="sr-only"> por </span>
    </template>
    <span class="font-semibold text-ink tabular-nums">{{ formatBRL(price) }}</span>
    <span v-if="discount && discount > 0" class="text-xs font-semibold text-ok">{{ discount }}% off</span>
  </p>
</template>
