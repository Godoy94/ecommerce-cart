import { render } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { createPinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import App from '../App.vue';
import { routes } from '../router';

export async function renderShop(path = '/') {
  const user = userEvent.setup();
  const router = createRouter({
    history: createMemoryHistory(),
    routes,
  });
  await router.push(path);
  await router.isReady();
  const view = render(App, {
    global: {
      plugins: [createPinia(), router],
    },
  });
  return { user, router, ...view };
}
