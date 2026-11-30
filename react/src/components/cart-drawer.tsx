import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { bindDialog } from '../lib/dialog';
import { formatBRL } from '../lib/money';
import { primaryClass, secondaryClass } from '../lib/ui';
import { useCart } from '../state/cart-context';
import { ProductImage, QuantityControl } from './product-bits';

export function CartDrawer() {
  const cart = useCart();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cart.open) return;
    const panel = panelRef.current;
    if (!panel) return;
    return bindDialog(panel, () => cart.setOpen(false));
  }, [cart.open, cart.setOpen]);

  if (!cart.open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-ink/40"
        aria-label="Fechar carrinho"
        onClick={() => cart.setOpen(false)}
      />
      <div
        id="carrinho"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-card shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="cart-title" className="font-display text-2xl">
            Carrinho
          </h2>
          <button type="button" className={secondaryClass} onClick={() => cart.setOpen(false)}>
            Fechar
          </button>
        </div>
        {cart.items.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center px-5">
            <p className="font-display text-3xl">Seu carrinho está vazio.</p>
            <p className="mt-2 text-sm text-mist">Escolha uma peça no mercado para continuar.</p>
            <button type="button" className={`${primaryClass} mt-6`} onClick={() => cart.setOpen(false)}>
              Continuar comprando
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {cart.items.map((item) => (
                <li key={item.productId} className="flex gap-3 border-b border-line pb-4">
                  <ProductImage src={item.thumbnail} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-contain bg-sand p-2" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium">{item.title}</p>
                    <p className="mt-1 text-sm tabular-nums text-mist">{formatBRL(item.price)}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <QuantityControl
                        value={item.quantity}
                        max={item.stock}
                        label={item.title}
                        onChange={(quantity) => cart.setQuantity(item.productId, quantity)}
                      />
                      <button
                        type="button"
                        className="text-sm text-danger underline-offset-4 hover:underline"
                        onClick={() => cart.remove(item.productId)}
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-5 py-4">
              <p className="flex items-baseline justify-between">
                <span className="text-sm text-mist">Subtotal</span>
                <span className="font-display text-2xl tabular-nums">{formatBRL(cart.subtotal)}</span>
              </p>
              <p className="mt-1 text-xs text-mist">Frete grátis nesta simulação. O pagamento não será cobrado.</p>
              <Link
                to="/checkout"
                className={`${primaryClass} mt-4 w-full`}
                onClick={() => cart.setOpen(false)}
              >
                Finalizar compra
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
