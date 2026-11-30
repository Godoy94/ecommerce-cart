import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Cart } from '../cart';
import { Catalog } from '../catalog';
import { categoryLabel } from '../lib/catalog';
import { containerClass, eyebrowClass, pageTitleClass, primaryClass, textLinkClass } from '../lib/ui';
import { PriceTag, ProductImage, QuantityControl, Rating } from '../widgets';

@Component({
  selector: 'app-product',
  imports: [RouterLink, ProductImage, Rating, PriceTag, QuantityControl],
  templateUrl: './product.html',
})
export class ProductPage {
  readonly id = input('');
  private readonly catalog = inject(Catalog);
  protected readonly cart = inject(Cart);
  private readonly title = inject(Title);
  protected readonly containerClass = containerClass;
  protected readonly eyebrowClass = eyebrowClass;
  protected readonly pageTitleClass = pageTitleClass;
  protected readonly primaryClass = primaryClass;
  protected readonly textLinkClass = textLinkClass;
  protected readonly label = categoryLabel;
  protected readonly source = this.catalog.source;
  protected readonly photo = signal(0);
  protected readonly quantity = signal(1);
  protected readonly product = computed(() => {
    const productId = Number(this.id());
    return this.catalog.products().find((item) => item.id === productId) ?? null;
  });
  protected readonly photos = computed(() => {
    const product = this.product();
    if (!product) return [];
    return product.images.length > 0 ? product.images : [product.thumbnail];
  });
  protected readonly selected = computed(() => {
    const photos = this.photos();
    return photos[Math.min(this.photo(), Math.max(photos.length - 1, 0))] ?? '';
  });
  protected readonly stockLabel = computed(() => {
    const product = this.product();
    if (!product) return '';
    if (product.stock < 1) return 'Esgotado';
    if (product.stock < 8) return `Últimas ${product.stock} unidades`;
    return `${product.stock} em estoque`;
  });

  constructor() {
    effect(() => {
      this.id();
      this.photo.set(0);
      this.quantity.set(1);
      const product = this.product();
      this.title.setTitle(product ? `${product.title} — Norte` : 'Produto — Norte');
    });
  }

  protected changeQuantity(next: number) {
    const max = Math.max(this.product()?.stock ?? 1, 1);
    this.quantity.set(Math.min(Math.max(1, next), max));
  }
}
