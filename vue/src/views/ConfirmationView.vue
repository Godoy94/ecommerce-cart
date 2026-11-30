<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import { useRoute } from 'vue-router';
import { paymentLabel } from '../lib/checkout';
import { maskCep } from '../lib/cpf';
import { formatBRL, formatWhen } from '../lib/money';
import { readOrder } from '../lib/orders';
import { containerClass, eyebrowClass, pageTitleClass, primaryClass } from '../lib/ui';

const route = useRoute();
const code = computed(() => String(route.params.code ?? ''));
const order = computed(() => (code.value ? readOrder(code.value) : null));
const address = computed(() => {
  if (!order.value) return [];
  const customer = order.value.customer;
  return [
    [customer.street, customer.number].filter(Boolean).join(', '),
    customer.complement.trim(),
    [customer.neighborhood, `${customer.city}/${customer.state}`].filter(Boolean).join(' — '),
    `CEP ${maskCep(customer.cep)}`,
  ].filter(Boolean);
});

watchEffect(() => {
  document.title = order.value ? `Pedido ${order.value.code} — Norte` : 'Pedido — Norte';
});
</script>

<template>
  <main v-if="!order" id="conteudo" tabindex="-1" :class="[containerClass, 'py-16 outline-none']">
    <p :class="eyebrowClass">Pedido</p>
    <h1 :class="['mt-2', pageTitleClass]">Pedido não encontrado</h1>
    <p class="mt-4 max-w-lg text-sm leading-6 text-mist">
      O comprovante fica salvo apenas neste navegador. Se você limpou os dados do site, o pedido simulado deixa de aparecer.
    </p>
    <RouterLink to="/" :class="[primaryClass, 'mt-6']">Voltar ao mercado</RouterLink>
  </main>
  <main v-else id="conteudo" tabindex="-1" :class="[containerClass, 'py-10 outline-none sm:py-16']">
    <div class="mx-auto max-w-2xl">
      <p :class="eyebrowClass">Pedido simulado</p>
      <h1 :class="['mt-2', pageTitleClass]">Recebemos o seu pedido</h1>
      <p class="mt-4 text-sm text-mist">
        Código <strong class="font-semibold text-ink">{{ order.code }}</strong>
        <span aria-hidden="true"> · </span>
        <time :datetime="order.createdAt">{{ formatWhen(order.createdAt) }}</time>
      </p>
      <p class="mt-6 rounded-3xl bg-clay-soft px-5 py-4 text-sm leading-6">
        Nenhum pagamento foi processado. Este fluxo demonstra validação, consulta de CEP e revisão do pedido.
      </p>
      <section class="mt-8 rounded-3xl border border-line bg-card p-5" aria-labelledby="pedido-itens">
        <h2 id="pedido-itens" class="font-display text-2xl">Itens</h2>
        <ul class="mt-4 space-y-3">
          <li v-for="item in order.items" :key="item.productId" class="flex justify-between gap-3 text-sm">
            <span>
              {{ item.title }}
              <span class="text-mist"> × {{ item.quantity }}</span>
            </span>
            <span class="tabular-nums">{{ formatBRL(item.price * item.quantity) }}</span>
          </li>
        </ul>
        <p class="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span>Total</span>
          <span class="font-display text-3xl tabular-nums">{{ formatBRL(order.subtotal) }}</span>
        </p>
      </section>
      <section class="mt-4 grid gap-4 sm:grid-cols-2">
        <div class="rounded-3xl border border-line bg-card p-5">
          <h2 class="font-display text-2xl">Entrega</h2>
          <p class="mt-3 text-sm leading-6">
            {{ order.customer.name }}<br />
            {{ order.customer.email }}<br />
            CPF {{ order.customer.cpf }}
          </p>
          <p class="mt-3 text-sm leading-6 text-mist">
            <span v-for="line in address" :key="line" class="block">{{ line }}</span>
          </p>
        </div>
        <div class="rounded-3xl border border-line bg-card p-5">
          <h2 class="font-display text-2xl">Pagamento</h2>
          <p class="mt-3 text-sm">{{ paymentLabel(order.customer.payment) }}</p>
          <p class="mt-2 text-sm text-mist">Método registrado apenas para a simulação.</p>
        </div>
      </section>
      <RouterLink to="/" :class="[primaryClass, 'mt-8']">Voltar ao mercado</RouterLink>
    </div>
  </main>
</template>
