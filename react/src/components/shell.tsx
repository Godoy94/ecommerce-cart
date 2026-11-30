import { useEffect } from 'react';
import { Outlet } from 'react-router';
import { useCart } from '../state/cart-context';
import { useCatalog } from '../state/catalog-context';
import { CartDrawer } from './cart-drawer';
import { Footer } from './footer';
import { Header } from './header';

export function Shell() {
  const { products } = useCatalog();
  const cart = useCart();

  useEffect(() => {
    if (products.length > 0) cart.reconcile(products);
  }, [products, cart.reconcile]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Ir para o conteúdo
      </a>
      <div className="bg-ink text-paper">
        <p className="px-4 py-2 text-center text-xs tracking-wide sm:text-sm">
          Vitrine de demonstração · pagamento simulado, sem cobrança
        </p>
      </div>
      <Header />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
      <CartDrawer />
      {cart.notice ? (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-40 flex justify-center px-4">
          <p role="status" className="max-w-md rounded-full bg-ink px-4 py-2 text-center text-sm text-paper shadow-lg">
            {cart.notice}
          </p>
        </div>
      ) : null}
    </div>
  );
}
