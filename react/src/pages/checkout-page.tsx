import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { lookupCep } from '../lib/cep';
import { maskCep, maskCpf, onlyDigits } from '../lib/cpf';
import { emptyCheckout, PAYMENT_METHODS, STATES } from '../lib/checkout';
import { checkoutSchema } from '../lib/checkout-schema';
import { formatBRL } from '../lib/money';
import { buildOrder, saveOrder } from '../lib/orders';
import { containerClass, eyebrowClass, inputClass, pageTitleClass, primaryClass, textLinkClass } from '../lib/ui';
import { useCart } from '../state/cart-context';
import { useDocumentTitle } from '../hooks/use-document-title';
import type { CheckoutInput } from '../types';

export function CheckoutPage() {
  useDocumentTitle('Checkout — Norte');
  const cart = useCart();
  const navigate = useNavigate();
  const [cepMessage, setCepMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, submitCount },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: emptyCheckout,
    mode: 'onBlur',
  });
  const cep = watch('cep');
  const cpfRegister = register('cpf');
  const cepRegister = register('cep');

  useEffect(() => {
    const digits = onlyDigits(cep ?? '');
    if (digits.length !== 8) {
      setCepMessage(null);
      return;
    }
    const controller = new AbortController();
    setCepMessage('Buscando endereço…');
    void lookupCep(digits, (input, init) => fetch(input, { ...init, signal: controller.signal }))
      .then((address) => {
        if (address.street) setValue('street', address.street, { shouldValidate: true });
        if (address.neighborhood) setValue('neighborhood', address.neighborhood, { shouldValidate: true });
        if (address.city) setValue('city', address.city, { shouldValidate: true });
        if (address.state) setValue('state', address.state, { shouldValidate: true });
        setCepMessage(address.street ? 'Endereço preenchido pelo ViaCEP.' : 'CEP encontrado. Complete o logradouro.');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setCepMessage(error instanceof Error ? error.message : 'Não foi possível consultar o CEP.');
      });
    return () => controller.abort();
  }, [cep, setValue]);

  if (cart.items.length === 0) {
    return (
      <main id="conteudo" tabIndex={-1} className={`${containerClass} py-16 outline-none`}>
        <p className={eyebrowClass}>Checkout</p>
        <h1 className={`mt-2 ${pageTitleClass}`}>Seu carrinho está vazio</h1>
        <p className="mt-4 max-w-lg text-sm leading-6 text-mist">
          Adicione um produto antes de simular o pedido. Nada é cobrado neste fluxo.
        </p>
        <Link to="/" className={`${primaryClass} mt-6`}>
          Ir ao mercado
        </Link>
      </main>
    );
  }

  const onSubmit = handleSubmit((values) => {
    const order = buildOrder(cart.items, values);
    saveOrder(order);
    cart.clear();
    void navigate(`/pedido/${order.code}`, { state: order });
  });

  function message(field: keyof CheckoutInput): string | undefined {
    return errors[field]?.message;
  }

  return (
    <main id="conteudo" tabIndex={-1} className={`${containerClass} py-8 outline-none sm:py-12`}>
      <p className={eyebrowClass}>Checkout simulado</p>
      <h1 className={`mt-2 ${pageTitleClass}`}>Entrega e pagamento</h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-mist">
        Preencha como em uma compra real. O pedido fica só neste navegador e nenhum valor é cobrado.
      </p>
      {submitCount > 0 && Object.keys(errors).length > 0 ? (
        <p className="mt-4 rounded-2xl border border-danger/30 bg-white px-4 py-3 text-sm text-danger" role="alert">
          Revise os campos destacados antes de continuar.
        </p>
      ) : null}
      <form noValidate className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]" onSubmit={onSubmit}>
        <div className="space-y-8">
          <fieldset className="space-y-4">
            <legend className="font-display text-2xl">Seus dados</legend>
            <Field id="checkout-name" label="Nome" error={message('name')}>
              <input id="checkout-name" className={inputClass(Boolean(message('name')))} autoComplete="name" aria-invalid={Boolean(message('name')) || undefined} aria-describedby={message('name') ? 'checkout-name-erro' : undefined} {...register('name')} />
            </Field>
            <Field id="checkout-email" label="E-mail" error={message('email')}>
              <input id="checkout-email" type="email" className={inputClass(Boolean(message('email')))} autoComplete="email" aria-invalid={Boolean(message('email')) || undefined} aria-describedby={message('email') ? 'checkout-email-erro' : undefined} {...register('email')} />
            </Field>
            <Field id="checkout-cpf" label="CPF" error={message('cpf')}>
              <input
                id="checkout-cpf"
                inputMode="numeric"
                autoComplete="off"
                className={inputClass(Boolean(message('cpf')))}
                aria-invalid={Boolean(message('cpf')) || undefined}
                aria-describedby={message('cpf') ? 'checkout-cpf-erro' : undefined}
                {...cpfRegister}
                onChange={(event) => {
                  event.target.value = maskCpf(event.target.value);
                  void cpfRegister.onChange(event);
                }}
              />
            </Field>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="font-display text-2xl">Endereço</legend>
            <Field id="checkout-cep" label="CEP" error={message('cep')} hint={cepMessage ?? undefined}>
              <input
                id="checkout-cep"
                inputMode="numeric"
                autoComplete="postal-code"
                className={inputClass(Boolean(message('cep')))}
                aria-invalid={Boolean(message('cep')) || undefined}
                aria-describedby={['checkout-cep-dica', message('cep') ? 'checkout-cep-erro' : ''].filter(Boolean).join(' ') || undefined}
                {...cepRegister}
                onChange={(event) => {
                  event.target.value = maskCep(event.target.value);
                  void cepRegister.onChange(event);
                }}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
              <Field id="checkout-street" label="Logradouro" error={message('street')}>
                <input id="checkout-street" className={inputClass(Boolean(message('street')))} autoComplete="address-line1" aria-invalid={Boolean(message('street')) || undefined} aria-describedby={message('street') ? 'checkout-street-erro' : undefined} {...register('street')} />
              </Field>
              <Field id="checkout-number" label="Número" error={message('number')}>
                <input id="checkout-number" className={inputClass(Boolean(message('number')))} aria-invalid={Boolean(message('number')) || undefined} aria-describedby={message('number') ? 'checkout-number-erro' : undefined} {...register('number')} />
              </Field>
            </div>
            <Field id="checkout-complement" label="Complemento" error={message('complement')} hint="Opcional">
              <input id="checkout-complement" className={inputClass(false)} autoComplete="address-line2" aria-describedby="checkout-complement-dica" {...register('complement')} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="checkout-neighborhood" label="Bairro" error={message('neighborhood')}>
                <input id="checkout-neighborhood" className={inputClass(Boolean(message('neighborhood')))} aria-invalid={Boolean(message('neighborhood')) || undefined} aria-describedby={message('neighborhood') ? 'checkout-neighborhood-erro' : undefined} {...register('neighborhood')} />
              </Field>
              <Field id="checkout-city" label="Cidade" error={message('city')}>
                <input id="checkout-city" className={inputClass(Boolean(message('city')))} autoComplete="address-level2" aria-invalid={Boolean(message('city')) || undefined} aria-describedby={message('city') ? 'checkout-city-erro' : undefined} {...register('city')} />
              </Field>
            </div>
            <div>
              <label htmlFor="checkout-state" className="mb-1.5 block text-sm font-medium">
                UF
              </label>
              <select
                id="checkout-state"
                className={inputClass(Boolean(message('state')))}
                autoComplete="address-level1"
                aria-invalid={Boolean(message('state')) || undefined}
                aria-describedby={message('state') ? 'checkout-state-erro' : undefined}
                {...register('state')}
              >
                <option value="">Selecione</option>
                {STATES.map(([uf, name]) => (
                  <option key={uf} value={uf}>
                    {uf} — {name}
                  </option>
                ))}
              </select>
              {message('state') ? (
                <p id="checkout-state-erro" className="mt-1 text-sm text-danger">
                  {message('state')}
                </p>
              ) : null}
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-2xl">Pagamento</legend>
            <p className="mt-2 text-sm text-mist">Escolha um método ilustrativo. Não pedimos número de cartão.</p>
            <div className="mt-4 grid gap-2">
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.id}
                  className="flex cursor-pointer gap-3 rounded-2xl border border-line bg-card px-3 py-3 has-[:checked]:border-clay has-[:checked]:bg-clay-soft"
                >
                  <input type="radio" value={method.id} className="mt-1 accent-clay" {...register('payment')} />
                  <span>
                    <span className="block text-sm font-medium">{method.label}</span>
                    <span className="block text-xs text-mist">{method.hint}</span>
                  </span>
                </label>
              ))}
            </div>
            {message('payment') ? (
              <p className="mt-2 text-sm text-danger" role="alert">
                {message('payment')}
              </p>
            ) : null}
          </fieldset>

          <button type="submit" className={primaryClass}>
            Confirmar pedido
          </button>
        </div>
        <aside className="rounded-3xl border border-line bg-card p-5 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl">Resumo</h2>
          <ul className="mt-4 space-y-3">
            {cart.items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="line-clamp-2">{item.title}</span>
                  <span className="text-mist"> × {item.quantity}</span>
                </span>
                <span className="shrink-0 tabular-nums">{formatBRL(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex justify-between border-t border-line pt-4 text-sm text-mist">
            <span>Frete</span>
            <span>Grátis</span>
          </p>
          <p className="mt-2 flex items-baseline justify-between">
            <span>Total</span>
            <span className="font-display text-3xl tabular-nums">{formatBRL(cart.subtotal)}</span>
          </p>
          <Link to="/" className={`${textLinkClass} mt-4 inline-block text-sm`}>
            Continuar comprando
          </Link>
        </aside>
      </form>
    </main>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-dica`} className="mt-1 text-xs text-mist">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-erro`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
