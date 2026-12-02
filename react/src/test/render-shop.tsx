import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Navigate, RouterProvider } from 'react-router';
import { Shell } from '../components/shell';
import { CatalogPage } from '../pages/catalog-page';
import { CheckoutPage } from '../pages/checkout-page';
import { ConfirmationPage } from '../pages/confirmation-page';
import { ProductPage } from '../pages/product-page';
import { CartProvider } from '../state/cart-context';
import { CatalogProvider } from '../state/catalog-context';

export function renderShop(path = '/') {
  const user = userEvent.setup();
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <Shell />,
        children: [
          { index: true, element: <CatalogPage /> },
          { path: 'produto/:id', element: <ProductPage /> },
          { path: 'checkout', element: <CheckoutPage /> },
          { path: 'pedido/:code', element: <ConfirmationPage /> },
          { path: '*', element: <Navigate to="/" replace /> },
        ],
      },
    ],
    { initialEntries: [path] },
  );

  return {
    user,
    router,
    ...render(
      <CatalogProvider>
        <CartProvider>
          <RouterProvider router={router} />
        </CartProvider>
      </CatalogProvider>,
    ),
  };
}
