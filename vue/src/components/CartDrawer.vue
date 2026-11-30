<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { bindDialog } from '../lib/dialog';
import { formatBRL } from '../lib/money';
import { primaryClass, secondaryClass } from '../lib/ui';
import { useCartStore } from '../stores/cart';
import ProductImage from './ProductImage.vue';
import QuantityControl from './QuantityControl.vue';

const cart = useCartStore();
const { open, items, subtotal } = storeToRefs(cart);
const panel = ref<HTMLElement | null>(null);
let unbind: (() => void) | null = null;

watch(open, async (isOpen) => {
  unbind?.();
  unbind = null;
  if (!isOpen) return;
  await nextTick();
  if (panel.value) unbind = bindDialog(panel.value, () => cart.close());
});

onBeforeUnmount(() => unbind?.());
</script>

<template>
  <div v-if="open" class="fixed inset-0 z-50">
    <button type="button" class="absolute inset-0 bg-ink/40" aria-label="Fechar carrinho" @click="cart.close()" />
    <div
      id="carrinho"
      ref="panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-title"
      tabindex="-1"
      class="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-card shadow-2xl outline-none"
    >
      <div class="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 id="cart-title" class="font-display text-2xl">Carrinho</h2>
        <button type="button" :class="secondaryClass" @click="cart.close()">Fechar</button>
      </div>
      <div v-if="items.length === 0" class="flex flex-1 flex-col items-start justify-center px-5">
        <p class="font-display text-3xl">Seu carrinho está vazio.</p>
        <p class="mt-2 text-sm text-mist">Escolha uma peça no mercado para continuar.</p>
        <button type="button" :class="[primaryClass, 'mt-6']" @click="cart.close()">Continuar comprando</button>
      </div>
      <template v-else>
        <ul class="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <li v-for="item in items" :key="item.productId" class="flex gap-3 border-b border-line pb-4">
            <ProductImage :src="item.thumbnail" alt="" class-name="h-20 w-20 shrink-0 rounded-2xl bg-sand object-contain p-2" />
            <div class="min-w-0 flex-1">
              <p class="line-clamp-2 text-sm font-medium">{{ item.title }}</p>
              <p class="mt-1 text-sm text-mist tabular-nums">{{ formatBRL(item.price) }}</p>
              <div class="mt-2 flex items-center justify-between gap-2">
                <QuantityControl
                  :value="item.quantity"
                  :max="item.stock"
                  :label="item.title"
                  @change="cart.setQuantity(item.productId, $event)"
                />
                <button type="button" class="text-sm text-danger underline-offset-4 hover:underline" @click="cart.remove(item.productId)">
                  Remover
                </button>
              </div>
            </div>
          </li>
        </ul>
        <div class="border-t border-line px-5 py-4">
          <p class="flex items-baseline justify-between">
            <span class="text-sm text-mist">Subtotal</span>
            <span class="font-display text-2xl tabular-nums">{{ formatBRL(subtotal) }}</span>
          </p>
          <p class="mt-1 text-xs text-mist">Frete grátis nesta simulação. O pagamento não será cobrado.</p>
          <RouterLink to="/checkout" :class="[primaryClass, 'mt-4 w-full']" @click="cart.close()">Finalizar compra</RouterLink>
        </div>
      </template>
    </div>
  </div>
</template>
