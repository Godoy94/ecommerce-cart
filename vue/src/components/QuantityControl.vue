<script setup lang="ts">
defineProps<{
  value: number;
  max: number;
  label: string;
}>();

const emit = defineEmits<{ change: [value: number] }>();
</script>

<template>
  <div class="inline-flex items-center rounded-full border border-line bg-card">
    <button
      type="button"
      class="px-3 py-1.5 text-lg leading-none disabled:opacity-40"
      :aria-label="`Diminuir quantidade de ${label}`"
      @click="emit('change', value - 1)"
    >
      −
    </button>
    <span class="min-w-6 text-center text-sm tabular-nums" aria-live="polite">{{ value }}</span>
    <button
      type="button"
      class="px-3 py-1.5 text-lg leading-none disabled:opacity-40"
      :aria-label="`Aumentar quantidade de ${label}`"
      :disabled="value >= max"
      @click="emit('change', value + 1)"
    >
      +
    </button>
  </div>
</template>
