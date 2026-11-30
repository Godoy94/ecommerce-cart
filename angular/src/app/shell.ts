import { Component, effect, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Cart } from './cart';
import { CartDrawer } from './cart-drawer';
import { Catalog } from './catalog';
import { Footer } from './footer';
import { Header } from './header';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Header, Footer, CartDrawer],
  templateUrl: './shell.html',
})
export class Shell {
  protected readonly cart = inject(Cart);
  private readonly catalog = inject(Catalog);
  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      const products = this.catalog.products();
      if (products.length > 0) this.cart.reconcile(products);
    });
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        if (event.urlAfterRedirects.startsWith('/checkout') || event.urlAfterRedirects.startsWith('/pedido')) {
          this.cart.close();
        }
      });
  }
}
