import { Component, computed, input, output, signal } from '@angular/core';
import { formatBRL } from './lib/money';

@Component({
  selector: 'app-product-image',
  template: `
    @if (failed() || !src()) {
      <div
        [class]="'grid place-items-center bg-sand font-display text-3xl text-clay ' + className()"
        role="img"
        [attr.aria-label]="alt() || 'Imagem indisponível'"
      >
        N
      </div>
    } @else {
      <img
        [src]="src()"
        [alt]="alt()"
        [class]="className()"
        [attr.loading]="eager() ? 'eager' : 'lazy'"
        decoding="async"
        (error)="failed.set(true)"
      />
    }
  `,
})
export class ProductImage {
  readonly src = input('');
  readonly alt = input('');
  readonly className = input('');
  readonly eager = input(false);
  readonly failed = signal(false);
}

@Component({
  selector: 'app-rating',
  template: `
    <p class="flex items-center gap-1 text-sm text-mist" [attr.aria-label]="'Avaliação ' + printed() + ' de 5'">
      <span aria-hidden="true" class="flex">
        @for (star of stars; track star) {
          <svg
            viewBox="0 0 20 20"
            [class]="star <= rounded() ? 'h-3.5 w-3.5 text-clay' : 'h-3.5 w-3.5 text-line'"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="m10 1.8 2.3 4.7 5.2.8-3.8 3.6.9 5.2L10 13.7 5.4 16.1l.9-5.2L2.5 7.3l5.2-.8L10 1.8Z"
            />
          </svg>
        }
      </span>
      <span aria-hidden="true" class="tabular-nums">{{ printed() }}</span>
    </p>
  `,
})
export class Rating {
  readonly value = input(0);
  readonly stars = [1, 2, 3, 4, 5];
  readonly rounded = computed(() => Math.round(this.value()));
  readonly printed = computed(() =>
    this.value().toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  );
}

@Component({
  selector: 'app-price',
  template: `
    <p class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      @if (compareAt(); as previous) {
        <span class="sr-only">De </span>
        <s class="text-sm text-mist">{{ format(previous) }}</s>
        <span class="sr-only"> por </span>
      }
      <span class="font-semibold text-ink tabular-nums">{{ format(price()) }}</span>
      @if (discount() > 0) {
        <span class="text-xs font-semibold text-ok">{{ discount() }}% off</span>
      }
    </p>
  `,
})
export class PriceTag {
  readonly price = input(0);
  readonly compareAt = input<number | null>(null);
  readonly discount = input(0);
  protected readonly format = formatBRL;
}

@Component({
  selector: 'app-quantity',
  template: `
    <div class="inline-flex items-center rounded-full border border-line bg-card">
      <button
        type="button"
        class="px-3 py-1.5 text-lg leading-none disabled:opacity-40"
        [attr.aria-label]="'Diminuir quantidade de ' + label()"
        (click)="changed.emit(value() - 1)"
      >
        −
      </button>
      <span class="min-w-6 text-center text-sm tabular-nums" aria-live="polite">{{ value() }}</span>
      <button
        type="button"
        class="px-3 py-1.5 text-lg leading-none disabled:opacity-40"
        [attr.aria-label]="'Aumentar quantidade de ' + label()"
        [disabled]="value() >= max()"
        (click)="changed.emit(value() + 1)"
      >
        +
      </button>
    </div>
  `,
})
export class QuantityControl {
  readonly value = input(1);
  readonly max = input(1);
  readonly label = input('');
  readonly changed = output<number>();
}
