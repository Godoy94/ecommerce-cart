import { Component, computed, input, output } from '@angular/core';
import { categoryLabel } from './lib/catalog';
import { chipClass, eyebrowClass, inputClass, textLinkClass } from './lib/ui';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.html',
})
export class Filters {
  readonly categories = input<string[]>([]);
  readonly category = input('');
  readonly min = input('');
  readonly max = input('');
  readonly bounds = input({ min: 0, max: 0 });
  readonly categoryChange = output<string>();
  readonly minChange = output<string>();
  readonly maxChange = output<string>();
  readonly cleared = output<void>();
  protected readonly eyebrowClass = eyebrowClass;
  protected readonly inputClass = inputClass;
  protected readonly textLinkClass = textLinkClass;
  protected readonly chipClass = chipClass;
  protected readonly label = categoryLabel;
  protected readonly inverted = computed(() => {
    const minNumber = Number(this.min().replace(',', '.'));
    const maxNumber = Number(this.max().replace(',', '.'));
    return this.min() !== '' && this.max() !== '' && Number.isFinite(minNumber) && Number.isFinite(maxNumber) && minNumber > maxNumber;
  });
  protected readonly active = computed(() => Boolean(this.category() || this.min() || this.max()));

  protected valueOf(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected floor(value: number): string {
    return Math.floor(value).toLocaleString('pt-BR');
  }

  protected ceil(value: number): string {
    return Math.ceil(value).toLocaleString('pt-BR');
  }
}
