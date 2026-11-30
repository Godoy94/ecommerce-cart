import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart } from './cart';
import { categoryLabel } from './lib/catalog';
import { primaryClass } from './lib/ui';
import type { Product } from './types';
import { PriceTag, ProductImage, Rating } from './widgets';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, ProductImage, Rating, PriceTag],
  templateUrl: './product-card.html',
})
export class ProductCard {
  readonly product = input.required<Product>();
  protected readonly cart = inject(Cart);
  protected readonly primaryClass = primaryClass;
  protected readonly label = categoryLabel;
}
