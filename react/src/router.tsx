import { createBrowserRouter, Navigate } from 'react-router';
import { Shell } from './components/shell';
import { CatalogPage } from './pages/catalog-page';
import { CheckoutPage } from './pages/checkout-page';
import { ConfirmationPage } from './pages/confirmation-page';
import { ProductPage } from './pages/product-page';

export const router = createBrowserRouter([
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
]);
