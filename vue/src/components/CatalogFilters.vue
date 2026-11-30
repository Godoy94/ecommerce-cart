<script setup lang="ts">
import { computed } from 'vue';
import { categoryLabel } from '../lib/catalog';
import { chipClass, eyebrowClass, inputClass, textLinkClass } from '../lib/ui';

const props = defineProps<{
  categories: string[];
  category: string;
  min: string;
  max: string;
  bounds: { min: number; max: number };
}>();

const emit = defineEmits<{
  category: [value: string];
  min: [value: string];
  max: [value: string];
  clear: [];
}>();

const inverted = computed(() => {
  const minNumber = Number(props.min.replace(',', '.'));
  const maxNumber = Number(props.max.replace(',', '.'));
  return props.min !== '' && props.max !== '' && Number.isFinite(minNumber) && Number.isFinite(maxNumber) && minNumber > maxNumber;
});
const active = computed(() => Boolean(props.category || props.min || props.max));
</script>

<template>
  <div class="space-y-6 rounded-3xl border border-line bg-card/70 p-4">
    <div>
      <h2 :class="eyebrowClass">Categoria</h2>
      <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Categoria">
        <button type="button" :class="chipClass(category === '')" :aria-pressed="category === ''" @click="emit('category', '')">
          Todas
        </button>
        <button
          v-for="item in categories"
          :key="item"
          type="button"
          :class="chipClass(category === item)"
          :aria-pressed="category === item"
          @click="emit('category', category === item ? '' : item)"
        >
          {{ categoryLabel(item) }}
        </button>
      </div>
    </div>
    <div>
      <h2 :class="eyebrowClass">Faixa de preço</h2>
      <div class="mt-3 grid grid-cols-2 gap-3">
        <label class="block text-sm" for="preco-min">
          <span class="mb-1 block text-mist">Mínimo</span>
          <input
            id="preco-min"
            :class="inputClass(inverted)"
            inputmode="decimal"
            :value="min"
            :placeholder="bounds.min ? bounds.min.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) : '0'"
            @input="emit('min', ($event.target as HTMLInputElement).value)"
          />
        </label>
        <label class="block text-sm" for="preco-max">
          <span class="mb-1 block text-mist">Máximo</span>
          <input
            id="preco-max"
            :class="inputClass(inverted)"
            inputmode="decimal"
            :value="max"
            :placeholder="bounds.max ? bounds.max.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) : '0'"
            @input="emit('max', ($event.target as HTMLInputElement).value)"
          />
        </label>
      </div>
      <p v-if="inverted" class="mt-2 text-sm text-danger" role="alert">O preço mínimo está maior que o máximo.</p>
      <p v-else class="mt-2 text-xs text-mist">Valores em reais.</p>
    </div>
    <button v-if="active" type="button" :class="textLinkClass" @click="emit('clear')">Limpar filtros</button>
  </div>
</template>
