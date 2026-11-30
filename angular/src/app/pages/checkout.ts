import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { EMPTY, catchError, debounceTime, distinctUntilChanged, filter, from, map, merge, switchMap, tap } from 'rxjs';
import { Cart } from '../cart';
import { lookupCep } from '../lib/cep';
import { maskCep, maskCpf, onlyDigits } from '../lib/cpf';
import { PAYMENT_METHODS, STATES } from '../lib/checkout';
import { fieldValidator } from '../lib/checkout-validators';
import { formatBRL } from '../lib/money';
import { buildOrder, saveOrder } from '../lib/orders';
import { containerClass, eyebrowClass, inputClass, pageTitleClass, primaryClass, textLinkClass } from '../lib/ui';
import type { CheckoutInput } from '../types';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
})
export class CheckoutPage {
  private readonly formBuilder = inject(FormBuilder);
  protected readonly cart = inject(Cart);
  private readonly router = inject(Router);
  protected readonly revision = signal(0);
  protected readonly submitted = signal(false);
  protected readonly cepMessage = signal<string | null>(null);
  protected readonly containerClass = containerClass;
  protected readonly eyebrowClass = eyebrowClass;
  protected readonly pageTitleClass = pageTitleClass;
  protected readonly primaryClass = primaryClass;
  protected readonly textLinkClass = textLinkClass;
  protected readonly inputClass = inputClass;
  protected readonly format = formatBRL;
  protected readonly methods = PAYMENT_METHODS;
  protected readonly states = STATES;
  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', fieldValidator('name')],
    email: ['', fieldValidator('email')],
    cpf: ['', fieldValidator('cpf')],
    cep: ['', fieldValidator('cep')],
    street: ['', fieldValidator('street')],
    number: ['', fieldValidator('number')],
    complement: [''],
    neighborhood: ['', fieldValidator('neighborhood')],
    city: ['', fieldValidator('city')],
    state: ['', fieldValidator('state')],
    payment: ['', fieldValidator('payment')],
  });

  constructor() {
    inject(Title).setTitle('Checkout — Norte');
    merge(this.form.valueChanges, this.form.statusChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.revision.update((value) => value + 1));

    this.form.controls.cep.valueChanges
      .pipe(
        map((value) => onlyDigits(value)),
        debounceTime(350),
        distinctUntilChanged(),
        tap((digits) => {
          if (digits.length !== 8) this.cepMessage.set(null);
        }),
        filter((digits) => digits.length === 8),
        switchMap((digits) =>
          from(lookupCep(digits)).pipe(
            tap((address) => {
              if (address.street) this.form.controls.street.setValue(address.street);
              if (address.neighborhood) this.form.controls.neighborhood.setValue(address.neighborhood);
              if (address.city) this.form.controls.city.setValue(address.city);
              if (address.state) this.form.controls.state.setValue(address.state);
              this.cepMessage.set(
                address.street ? 'Endereço preenchido pelo ViaCEP.' : 'CEP encontrado. Complete o logradouro.',
              );
            }),
            catchError((error: unknown) => {
              const message = error instanceof Error ? error.message : 'Não foi possível consultar o CEP.';
              this.cepMessage.set(message);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  protected errors(field: keyof CheckoutInput): string | null {
    this.revision();
    const control = this.form.controls[field];
    if (!(control.touched || this.submitted()) || !control.errors) return null;
    const message = control.errors['message'];
    return typeof message === 'string' ? message : null;
  }

  protected onCpf(event: Event) {
    this.form.controls.cpf.setValue(maskCpf((event.target as HTMLInputElement).value));
  }

  protected onCep(event: Event) {
    this.form.controls.cep.setValue(maskCep((event.target as HTMLInputElement).value));
  }

  protected submit() {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.revision.update((value) => value + 1);
    if (this.form.invalid || this.cart.items().length === 0) {
      const first = (Object.keys(this.form.controls) as (keyof CheckoutInput)[]).find(
        (key) => this.form.controls[key].invalid,
      );
      if (first) document.getElementById(`checkout-${first}`)?.focus();
      return;
    }
    const order = buildOrder(this.cart.items(), this.form.getRawValue());
    saveOrder(order);
    this.cart.clear();
    void this.router.navigate(['/pedido', order.code]);
  }
}
