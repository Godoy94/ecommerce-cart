import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import AppShell from './components/AppShell.vue';
import CatalogView from './views/CatalogView.vue';
import CheckoutView from './views/CheckoutView.vue';
import ConfirmationView from './views/ConfirmationView.vue';
import ProductView from './views/ProductView.vue';

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: AppShell,
    children: [
      { path: '', name: 'catalog', component: CatalogView },
      { path: 'produto/:id', name: 'product', component: ProductView },
      { path: 'checkout', name: 'checkout', component: CheckoutView },
      { path: 'pedido/:code', name: 'confirmation', component: ConfirmationView },
      { path: ':pathMatch(.*)*', redirect: '/' },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { top: 0 };
  },
  routes,
});

export default router;
