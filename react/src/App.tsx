import { RouterProvider } from 'react-router';
import { router } from './router';
import { CartProvider } from './state/cart-context';
import { CatalogProvider } from './state/catalog-context';

export default function App() {
  return (
    <CatalogProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </CatalogProvider>
  );
}
