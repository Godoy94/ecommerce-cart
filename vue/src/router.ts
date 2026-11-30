import { createRouter, createWebHistory } from 'vue-router';
import AppShell from './components/AppShell.vue';
import CatalogView from './views/CatalogView.vue';
import CheckoutView from './views/CheckoutView.vue';
import ConfirmationView from './views/ConfirmationView.vue';
import ProductView from './views/ProductView.vue';

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { top: 0 };
  },
  routes: [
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
  ],
});

export default router;
