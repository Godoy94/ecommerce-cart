import { Link, useLocation, useParams } from 'react-router';
import { paymentLabel } from '../lib/checkout';
import { maskCep } from '../lib/cpf';
import { formatBRL, formatWhen } from '../lib/money';
import { readOrder } from '../lib/orders';
import { containerClass, eyebrowClass, pageTitleClass, primaryClass } from '../lib/ui';
import { useDocumentTitle } from '../hooks/use-document-title';
import type { Order } from '../types';

export function ConfirmationPage() {
  const { code = '' } = useParams();
  const location = useLocation();
  const routed = location.state as Order | null;
  const order = readOrder(code) ?? (routed && routed.code === code ? routed : null);
  useDocumentTitle(order ? `Pedido ${order.code} — Norte` : 'Pedido — Norte');

  if (!order) {
    return (
      <main id="conteudo" tabIndex={-1} className={`${containerClass} py-16 outline-none`}>
        <p className={eyebrowClass}>Pedido</p>
        <h1 className={`mt-2 ${pageTitleClass}`}>Pedido não encontrado</h1>
        <p className="mt-4 max-w-lg text-sm leading-6 text-mist">
          O comprovante fica salvo apenas neste navegador. Se você limpou os dados do site, o pedido simulado deixa de aparecer.
        </p>
        <Link to="/" className={`${primaryClass} mt-6`}>
          Voltar ao mercado
        </Link>
      </main>
    );
  }

  const { customer } = order;
  const address = [
    [customer.street, customer.number].filter(Boolean).join(', '),
    customer.complement.trim(),
    [customer.neighborhood, `${customer.city}/${customer.state}`].filter(Boolean).join(' — '),
    `CEP ${maskCep(customer.cep)}`,
  ].filter(Boolean);

  return (
    <main id="conteudo" tabIndex={-1} className={`${containerClass} py-10 outline-none sm:py-16`}>
      <div className="mx-auto max-w-2xl">
        <p className={eyebrowClass}>Pedido simulado</p>
        <h1 className={`mt-2 ${pageTitleClass}`}>Recebemos o seu pedido</h1>
        <p className="mt-4 text-sm text-mist">
          Código <strong className="font-semibold text-ink">{order.code}</strong>
          <span aria-hidden="true"> · </span>
          <time dateTime={order.createdAt}>{formatWhen(order.createdAt)}</time>
        </p>
        <p className="mt-6 rounded-3xl bg-clay-soft px-5 py-4 text-sm leading-6">
          Nenhum pagamento foi processado. Este fluxo demonstra validação, consulta de CEP e revisão do pedido.
        </p>
        <section className="mt-8 rounded-3xl border border-line bg-card p-5" aria-labelledby="pedido-itens">
          <h2 id="pedido-itens" className="font-display text-2xl">
            Itens
          </h2>
          <ul className="mt-4 space-y-3">
            {order.items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-3 text-sm">
                <span>
                  {item.title}
                  <span className="text-mist"> × {item.quantity}</span>
                </span>
                <span className="tabular-nums">{formatBRL(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            <span>Total</span>
            <span className="font-display text-3xl tabular-nums">{formatBRL(order.subtotal)}</span>
          </p>
        </section>
        <section className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-line bg-card p-5">
            <h2 className="font-display text-2xl">Entrega</h2>
            <p className="mt-3 text-sm leading-6">
              {customer.name}
              <br />
              {customer.email}
              <br />
              CPF {customer.cpf}
            </p>
            <p className="mt-3 text-sm leading-6 text-mist">
              {address.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>
          <div className="rounded-3xl border border-line bg-card p-5">
            <h2 className="font-display text-2xl">Pagamento</h2>
            <p className="mt-3 text-sm">{paymentLabel(customer.payment)}</p>
            <p className="mt-2 text-sm text-mist">Método registrado apenas para a simulação.</p>
          </div>
        </section>
        <Link to="/" className={`${primaryClass} mt-8`}>
          Voltar ao mercado
        </Link>
      </div>
    </main>
  );
}
