<script setup lang="ts">
import { computed, reactive, ref, watch, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { lookupCep } from '../lib/cep';
import { maskCep, maskCpf, onlyDigits } from '../lib/cpf';
import { emptyCheckout, PAYMENT_METHODS, STATES, validateCheckout } from '../lib/checkout';
import { formatBRL } from '../lib/money';
import { buildOrder, saveOrder } from '../lib/orders';
import { containerClass, eyebrowClass, inputClass, pageTitleClass, primaryClass, textLinkClass } from '../lib/ui';
import { useCartStore } from '../stores/cart';
import type { CheckoutInput } from '../types';

const router = useRouter();
const cart = useCartStore();
const { items, subtotal } = storeToRefs(cart);
const form = reactive<CheckoutInput>({ ...emptyCheckout });
const touched = reactive<Partial<Record<keyof CheckoutInput, boolean>>>({});
const submitted = ref(false);
const cepMessage = ref('');
const errors = computed(() => validateCheckout(form));
let cepTimer = 0;
let cepToken = 0;

watchEffect(() => {
  document.title = 'Checkout — Norte';
});

watch(
  () => form.cep,
  (value) => {
    window.clearTimeout(cepTimer);
    const digits = onlyDigits(value);
    if (digits.length !== 8) {
      cepMessage.value = '';
      return;
    }
    cepTimer = window.setTimeout(() => {
      const token = ++cepToken;
      cepMessage.value = 'Buscando endereço…';
      void lookupCep(digits)
        .then((address) => {
          if (token !== cepToken) return;
          if (address.street) form.street = address.street;
          if (address.neighborhood) form.neighborhood = address.neighborhood;
          if (address.city) form.city = address.city;
          if (address.state) form.state = address.state;
          cepMessage.value = address.street ? 'Endereço preenchido pelo ViaCEP.' : 'CEP encontrado. Complete o logradouro.';
        })
        .catch((error: unknown) => {
          if (token !== cepToken) return;
          cepMessage.value = error instanceof Error ? error.message : 'Não foi possível consultar o CEP.';
        });
    }, 350);
  },
);

function show(field: keyof CheckoutInput): string {
  if (!submitted.value && !touched[field]) return '';
  return errors.value[field] ?? '';
}

function touch(field: keyof CheckoutInput) {
  touched[field] = true;
}

const fields = ['name', 'email', 'cpf', 'cep', 'street', 'number', 'neighborhood', 'city', 'state', 'payment'] as const;

function submit() {
  submitted.value = true;
  if (Object.keys(errors.value).length > 0 || items.value.length === 0) {
    const first = fields.find((field) => errors.value[field]);
    if (first) document.getElementById(`checkout-${first}`)?.focus();
    return;
  }
  const order = buildOrder(items.value, { ...form });
  saveOrder(order);
  cart.clear();
  void router.push({ path: `/pedido/${order.code}` });
}
</script>

<template>
  <main v-if="items.length === 0" id="conteudo" tabindex="-1" :class="[containerClass, 'py-16 outline-none']">
    <p :class="eyebrowClass">Checkout</p>
    <h1 :class="['mt-2', pageTitleClass]">Seu carrinho está vazio</h1>
    <p class="mt-4 max-w-lg text-sm leading-6 text-mist">
      Adicione um produto antes de simular o pedido. Nada é cobrado neste fluxo.
    </p>
    <RouterLink to="/" :class="[primaryClass, 'mt-6']">Ir ao mercado</RouterLink>
  </main>
  <main v-else id="conteudo" tabindex="-1" :class="[containerClass, 'py-8 outline-none sm:py-12']">
    <p :class="eyebrowClass">Checkout simulado</p>
    <h1 :class="['mt-2', pageTitleClass]">Entrega e pagamento</h1>
    <p class="mt-4 max-w-2xl text-sm leading-6 text-mist">
      Preencha como em uma compra real. O pedido fica só neste navegador e nenhum valor é cobrado.
    </p>
    <p
      v-if="submitted && Object.keys(errors).length > 0"
      class="mt-4 rounded-2xl border border-danger/30 bg-white px-4 py-3 text-sm text-danger"
      role="alert"
    >
      Revise os campos destacados antes de continuar.
    </p>
    <form novalidate class="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]" @submit.prevent="submit">
      <div class="space-y-8">
        <fieldset class="space-y-4">
          <legend class="font-display text-2xl">Seus dados</legend>
          <div>
            <label for="checkout-name" class="mb-1.5 block text-sm font-medium">Nome</label>
            <input id="checkout-name" v-model="form.name" autocomplete="name" :class="inputClass(Boolean(show('name')))" :aria-invalid="show('name') ? true : undefined" :aria-describedby="show('name') ? 'checkout-name-erro' : undefined" @blur="touch('name')" />
            <p v-if="show('name')" id="checkout-name-erro" class="mt-1 text-sm text-danger">{{ show('name') }}</p>
          </div>
          <div>
            <label for="checkout-email" class="mb-1.5 block text-sm font-medium">E-mail</label>
            <input id="checkout-email" v-model="form.email" type="email" autocomplete="email" :class="inputClass(Boolean(show('email')))" :aria-invalid="show('email') ? true : undefined" :aria-describedby="show('email') ? 'checkout-email-erro' : undefined" @blur="touch('email')" />
            <p v-if="show('email')" id="checkout-email-erro" class="mt-1 text-sm text-danger">{{ show('email') }}</p>
          </div>
          <div>
            <label for="checkout-cpf" class="mb-1.5 block text-sm font-medium">CPF</label>
            <input
              id="checkout-cpf"
              :value="form.cpf"
              inputmode="numeric"
              autocomplete="off"
              :class="inputClass(Boolean(show('cpf')))"
              :aria-invalid="show('cpf') ? true : undefined"
              :aria-describedby="show('cpf') ? 'checkout-cpf-erro' : undefined"
              @input="form.cpf = maskCpf(($event.target as HTMLInputElement).value)"
              @blur="touch('cpf')"
            />
            <p v-if="show('cpf')" id="checkout-cpf-erro" class="mt-1 text-sm text-danger">{{ show('cpf') }}</p>
          </div>
        </fieldset>

        <fieldset class="space-y-4">
          <legend class="font-display text-2xl">Endereço</legend>
          <div>
            <label for="checkout-cep" class="mb-1.5 block text-sm font-medium">CEP</label>
            <input
              id="checkout-cep"
              :value="form.cep"
              inputmode="numeric"
              autocomplete="postal-code"
              :class="inputClass(Boolean(show('cep')))"
              :aria-invalid="show('cep') ? true : undefined"
              :aria-describedby="[cepMessage ? 'checkout-cep-dica' : '', show('cep') ? 'checkout-cep-erro' : ''].filter(Boolean).join(' ') || undefined"
              @input="form.cep = maskCep(($event.target as HTMLInputElement).value)"
              @blur="touch('cep')"
            />
            <p v-if="cepMessage" id="checkout-cep-dica" class="mt-1 text-xs text-mist">{{ cepMessage }}</p>
            <p v-if="show('cep')" id="checkout-cep-erro" class="mt-1 text-sm text-danger">{{ show('cep') }}</p>
          </div>
          <div class="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <div>
              <label for="checkout-street" class="mb-1.5 block text-sm font-medium">Logradouro</label>
              <input id="checkout-street" v-model="form.street" autocomplete="address-line1" :class="inputClass(Boolean(show('street')))" :aria-invalid="show('street') ? true : undefined" @blur="touch('street')" />
              <p v-if="show('street')" id="checkout-street-erro" class="mt-1 text-sm text-danger">{{ show('street') }}</p>
            </div>
            <div>
              <label for="checkout-number" class="mb-1.5 block text-sm font-medium">Número</label>
              <input id="checkout-number" v-model="form.number" :class="inputClass(Boolean(show('number')))" :aria-invalid="show('number') ? true : undefined" @blur="touch('number')" />
              <p v-if="show('number')" id="checkout-number-erro" class="mt-1 text-sm text-danger">{{ show('number') }}</p>
            </div>
          </div>
          <div>
            <label for="checkout-complement" class="mb-1.5 block text-sm font-medium">Complemento</label>
            <input id="checkout-complement" v-model="form.complement" autocomplete="address-line2" :class="inputClass(false)" aria-describedby="checkout-complement-dica" />
            <p id="checkout-complement-dica" class="mt-1 text-xs text-mist">Opcional</p>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label for="checkout-neighborhood" class="mb-1.5 block text-sm font-medium">Bairro</label>
              <input id="checkout-neighborhood" v-model="form.neighborhood" :class="inputClass(Boolean(show('neighborhood')))" :aria-invalid="show('neighborhood') ? true : undefined" @blur="touch('neighborhood')" />
              <p v-if="show('neighborhood')" class="mt-1 text-sm text-danger">{{ show('neighborhood') }}</p>
            </div>
            <div>
              <label for="checkout-city" class="mb-1.5 block text-sm font-medium">Cidade</label>
              <input id="checkout-city" v-model="form.city" autocomplete="address-level2" :class="inputClass(Boolean(show('city')))" :aria-invalid="show('city') ? true : undefined" @blur="touch('city')" />
              <p v-if="show('city')" class="mt-1 text-sm text-danger">{{ show('city') }}</p>
            </div>
          </div>
          <div>
            <label for="checkout-state" class="mb-1.5 block text-sm font-medium">UF</label>
            <select id="checkout-state" v-model="form.state" autocomplete="address-level1" :class="inputClass(Boolean(show('state')))" :aria-invalid="show('state') ? true : undefined" @blur="touch('state')">
              <option value="">Selecione</option>
              <option v-for="[uf, name] in STATES" :key="uf" :value="uf">{{ uf }} — {{ name }}</option>
            </select>
            <p v-if="show('state')" class="mt-1 text-sm text-danger">{{ show('state') }}</p>
          </div>
        </fieldset>

        <fieldset>
          <legend class="font-display text-2xl">Pagamento</legend>
          <p class="mt-2 text-sm text-mist">Escolha um método ilustrativo. Não pedimos número de cartão.</p>
          <div class="mt-4 grid gap-2">
            <label
              v-for="method in PAYMENT_METHODS"
              :key="method.id"
              class="flex cursor-pointer gap-3 rounded-2xl border border-line bg-card px-3 py-3 has-[:checked]:border-clay has-[:checked]:bg-clay-soft"
            >
              <input v-model="form.payment" type="radio" :value="method.id" class="mt-1 accent-clay" @change="touch('payment')" />
              <span>
                <span class="block text-sm font-medium">{{ method.label }}</span>
                <span class="block text-xs text-mist">{{ method.hint }}</span>
              </span>
            </label>
          </div>
          <p v-if="show('payment')" class="mt-2 text-sm text-danger" role="alert">{{ show('payment') }}</p>
        </fieldset>
        <button type="submit" :class="primaryClass">Confirmar pedido</button>
      </div>
      <aside class="rounded-3xl border border-line bg-card p-5 lg:sticky lg:top-28">
        <h2 class="font-display text-2xl">Resumo</h2>
        <ul class="mt-4 space-y-3">
          <li v-for="item in items" :key="item.productId" class="flex justify-between gap-3 text-sm">
            <span class="min-w-0">
              <span class="line-clamp-2">{{ item.title }}</span>
              <span class="text-mist"> × {{ item.quantity }}</span>
            </span>
            <span class="shrink-0 tabular-nums">{{ formatBRL(item.price * item.quantity) }}</span>
          </li>
        </ul>
        <p class="mt-4 flex justify-between border-t border-line pt-4 text-sm text-mist">
          <span>Frete</span>
          <span>Grátis</span>
        </p>
        <p class="mt-2 flex items-baseline justify-between">
          <span>Total</span>
          <span class="font-display text-3xl tabular-nums">{{ formatBRL(subtotal) }}</span>
        </p>
        <RouterLink to="/" :class="[textLinkClass, 'mt-4 inline-block text-sm']">Continuar comprando</RouterLink>
      </aside>
    </form>
  </main>
</template>
