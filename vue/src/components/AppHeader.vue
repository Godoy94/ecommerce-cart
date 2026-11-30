<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { inputClass } from '../lib/ui';
import { useCartStore } from '../stores/cart';

const route = useRoute();
const router = useRouter();
const cart = useCartStore();
const { count, open } = storeToRefs(cart);
const term = ref('');

const query = computed(() => (route.path === '/' ? String(route.query.q ?? '') : ''));
watch(query, (value) => {
  term.value = value;
}, { immediate: true });

const itemLabel = computed(() => (count.value === 1 ? '1 item' : `${count.value} itens`));

function commit(nextTerm: string) {
  if (route.path === '/') {
    const queryParams = { ...route.query };
    if (nextTerm) queryParams.q = nextTerm;
    else delete queryParams.q;
    void router.replace({ query: queryParams });
    return;
  }
  void router.push({ path: '/', query: nextTerm ? { q: nextTerm } : {} });
}

function onInput(event: Event) {
  const next = (event.target as HTMLInputElement).value;
  term.value = next;
  commit(next);
}
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-line/80 bg-paper/90 backdrop-blur">
    <div class="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
      <div class="flex items-center gap-3">
        <RouterLink to="/" class="flex min-w-0 items-center gap-2.5">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-clay text-white">
            <svg viewBox="0 0 24 24" class="h-4 w-4" aria-hidden="true">
              <path fill="currentColor" d="M12 2.4 19 14h-4.2v7.6H9.2V14H5L12 2.4Z" />
            </svg>
          </span>
          <span class="min-w-0">
            <span class="block font-display text-2xl leading-none tracking-tight">Norte</span>
            <span class="text-[0.68rem] font-semibold tracking-[0.18em] text-mist uppercase">Mercado</span>
          </span>
        </RouterLink>
        <form role="search" class="relative mx-auto hidden min-w-0 max-w-xl flex-1 md:block" @submit.prevent="commit(term.trim())">
          <label for="busca" class="sr-only">Buscar produtos</label>
          <input
            id="busca"
            type="search"
            name="q"
            :value="term"
            placeholder="Buscar por nome, marca ou categoria"
            :class="[inputClass(false), 'pr-16']"
            @input="onInput"
          />
          <button
            v-if="term"
            type="button"
            class="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-mist"
            @click="term = ''; commit('')"
          >
            Limpar
          </button>
        </form>
        <button
          type="button"
          class="ml-auto inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-2 text-sm font-medium"
          :aria-expanded="open"
          aria-controls="carrinho"
          :aria-label="`Abrir carrinho, ${itemLabel}`"
          @click="cart.open = true"
        >
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M6.5 8h11l-.8 12H7.3L6.5 8Z" />
            <path d="M9 8V6.8A3 3 0 0 1 12 3.8 3 3 0 0 1 15 6.8V8" />
          </svg>
          <span class="hidden sm:inline" aria-hidden="true">Carrinho</span>
          <span
            v-if="count > 0"
            class="grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-xs text-white tabular-nums"
            aria-hidden="true"
          >
            {{ count > 99 ? '99+' : count }}
          </span>
        </button>
      </div>
      <form role="search" class="relative md:hidden" @submit.prevent="commit(term.trim())">
        <label for="busca-mobile" class="sr-only">Buscar produtos</label>
        <input
          id="busca-mobile"
          type="search"
          name="q"
          :value="term"
          placeholder="Buscar por nome, marca ou categoria"
          :class="inputClass(false)"
          @input="onInput"
        />
      </form>
    </div>
  </header>
</template>
