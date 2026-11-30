import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart } from './cart';
import { bindDialog } from './lib/dialog';
import { formatBRL } from './lib/money';
import { primaryClass, secondaryClass } from './lib/ui';
import { ProductImage, QuantityControl } from './widgets';

@Component({
  selector: 'app-cart-drawer',
  imports: [RouterLink, ProductImage, QuantityControl],
  templateUrl: './cart-drawer.html',
})
export class CartDrawer {
  protected readonly cart = inject(Cart);
  protected readonly format = formatBRL;
  protected readonly primaryClass = primaryClass;
  protected readonly secondaryClass = secondaryClass;
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  constructor() {
    effect((onCleanup) => {
      if (!this.cart.open()) return;
      const element = this.panel()?.nativeElement;
      if (!element) return;
      onCleanup(bindDialog(element, () => this.cart.close()));
    });
  }
}
