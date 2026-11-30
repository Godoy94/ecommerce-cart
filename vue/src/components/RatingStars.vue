<script setup lang="ts">
const props = defineProps<{ value: number }>();
const rounded = Math.round(props.value);
const printed = props.value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
</script>

<template>
  <p class="flex items-center gap-1 text-sm text-mist" :aria-label="`Avaliação ${printed} de 5`">
    <span aria-hidden="true" class="flex">
      <svg
        v-for="star in 5"
        :key="star"
        viewBox="0 0 20 20"
        :class="['h-3.5 w-3.5', star <= rounded ? 'text-clay' : 'text-line']"
        aria-hidden="true"
      >
        <path fill="currentColor" d="m10 1.8 2.3 4.7 5.2.8-3.8 3.6.9 5.2L10 13.7 5.4 16.1l.9-5.2L2.5 7.3l5.2-.8L10 1.8Z" />
      </svg>
    </span>
    <span aria-hidden="true" class="tabular-nums">{{ printed }}</span>
  </p>
</template>
