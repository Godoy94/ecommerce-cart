<script setup lang="ts">
import { ref } from 'vue';

defineProps<{
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}>();

const failed = ref(false);
</script>

<template>
  <div
    v-if="failed || !src"
    :class="['grid place-items-center bg-sand font-display text-3xl text-clay', className]"
    role="img"
    :aria-label="alt || 'Imagem indisponível'"
  >
    N
  </div>
  <img
    v-else
    :src="src"
    :alt="alt"
    :loading="eager ? 'eager' : 'lazy'"
    decoding="async"
    :class="className"
    @error="failed = true"
  />
</template>
