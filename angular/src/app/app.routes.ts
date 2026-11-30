import { Routes } from '@angular/router';
import { Shell } from './shell';
import { CatalogPage } from './pages/catalog';
import { CheckoutPage } from './pages/checkout';
import { ConfirmationPage } from './pages/confirmation';
import { ProductPage } from './pages/product';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: '', component: CatalogPage },
      { path: 'produto/:id', component: ProductPage },
      { path: 'checkout', component: CheckoutPage },
      { path: 'pedido/:code', component: ConfirmationPage },
    ],
  },
  { path: '**', redirectTo: '' },
];
