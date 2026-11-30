import { Injectable, signal } from '@angular/core';
import { loadCatalog } from './lib/catalog';
import type { Product } from './types';

@Injectable({ providedIn: 'root' })
export class Catalog {
  readonly products = signal<Product[]>([]);
  readonly source = signal<'loading' | 'api' | 'fallback'>('loading');

  constructor() {
    void loadCatalog().then((result) => {
      this.products.set(result.products);
      this.source.set(result.source);
    });
  }
}
