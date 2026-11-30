import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { Catalog } from '../catalog';
import { Filters } from '../filters';
import {
  categoriesIn,
  filterProducts,
  parseMoneyParam,
  parseSort,
  priceBounds,
  productCountLabel,
} from '../lib/catalog';
import { containerClass, eyebrowClass, inputClass, pageTitleClass } from '../lib/ui';
import { ProductCard } from '../product-card';

@Component({
  selector: 'app-catalog',
  imports: [Filters, ProductCard],
  templateUrl: './catalog.html',
})
export class CatalogPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly catalog = inject(Catalog);
  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  protected readonly containerClass = containerClass;
  protected readonly eyebrowClass = eyebrowClass;
  protected readonly pageTitleClass = pageTitleClass;
  protected readonly inputClass = inputClass;
  protected readonly source = this.catalog.source;
  protected readonly skeletons = [1, 2, 3, 4, 5, 6];
  protected readonly search = computed(() => this.params().get('q') ?? '');
  protected readonly category = computed(() => this.params().get('categoria') ?? '');
  protected readonly minRaw = computed(() => this.params().get('min') ?? '');
  protected readonly maxRaw = computed(() => this.params().get('max') ?? '');
  protected readonly sort = computed(() => parseSort(this.params().get('ordem')));
  protected readonly categories = computed(() => categoriesIn(this.catalog.products()));
  protected readonly bounds = computed(() => priceBounds(this.catalog.products()));
  protected readonly visible = computed(() =>
    filterProducts(this.catalog.products(), {
      search: this.search(),
      category: this.category(),
      min: parseMoneyParam(this.minRaw()),
      max: parseMoneyParam(this.maxRaw()),
      sort: this.sort(),
    }),
  );
  protected readonly countLabel = productCountLabel;

  constructor() {
    inject(Title).setTitle('Norte — mercado');
  }

  protected update(partial: Record<string, string>) {
    const params = { ...this.route.snapshot.queryParams };
    for (const [key, value] of Object.entries(partial)) {
      if (!value) delete params[key];
      else params[key] = value;
    }
    void this.router.navigate([], { queryParams: params, replaceUrl: true });
  }

  protected clearAll() {
    void this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  protected onSort(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.update({ ordem: value === 'destaque' ? '' : value });
  }
}
