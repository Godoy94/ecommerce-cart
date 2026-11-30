import { Component, computed, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { paymentLabel } from '../lib/checkout';
import { maskCep } from '../lib/cpf';
import { formatBRL, formatWhen } from '../lib/money';
import { readOrder } from '../lib/orders';
import { containerClass, eyebrowClass, pageTitleClass, primaryClass } from '../lib/ui';

@Component({
  selector: 'app-confirmation',
  imports: [RouterLink],
  templateUrl: './confirmation.html',
})
export class ConfirmationPage {
  readonly code = input('');
  protected readonly containerClass = containerClass;
  protected readonly eyebrowClass = eyebrowClass;
  protected readonly pageTitleClass = pageTitleClass;
  protected readonly primaryClass = primaryClass;
  protected readonly format = formatBRL;
  protected readonly when = formatWhen;
  protected readonly pay = paymentLabel;
  protected readonly order = computed(() => (this.code() ? readOrder(this.code()) : null));
  protected readonly address = computed(() => {
    const order = this.order();
    if (!order) return [];
    const customer = order.customer;
    return [
      [customer.street, customer.number].filter(Boolean).join(', '),
      customer.complement.trim(),
      [customer.neighborhood, `${customer.city}/${customer.state}`].filter(Boolean).join(' — '),
      `CEP ${maskCep(customer.cep)}`,
    ].filter(Boolean);
  });

  constructor() {
    const title = inject(Title);
    queueMicrotask(() => {
      const order = this.order();
      title.setTitle(order ? `Pedido ${order.code} — Norte` : 'Pedido — Norte');
    });
  }
}
