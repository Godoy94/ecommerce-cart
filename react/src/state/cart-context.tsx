import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  addToCart,
  cartCount,
  cartSubtotal,
  cartsEqual,
  persistCart,
  readStoredCart,
  reconcileCart,
  removeFromCart,
  setCartQuantity,
} from '../lib/cart';
import type { CartItem, Product } from '../types';

interface CartApi {
  items: CartItem[];
  open: boolean;
  notice: string;
  count: number;
  subtotal: number;
  setOpen: (open: boolean) => void;
  add: (product: Product, quantity?: number) => void;
  remove: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  clear: () => void;
  reconcile: (products: Product[]) => void;
}

const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readStoredCart());
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const timer = useRef<number | null>(null);

  useEffect(() => {
    persistCart(items);
  }, [items]);

  useEffect(() => {
    return () => {
      if (timer.current != null) window.clearTimeout(timer.current);
    };
  }, []);

  const notify = useCallback((message: string) => {
    setNotice(message);
    if (timer.current != null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(''), 3200);
  }, []);

  const add = useCallback(
    (product: Product, quantity = 1) => {
      let message = '';
      setItems((current) => {
        const next = addToCart(current, product, quantity);
        message =
          next === current
            ? product.stock < 1
              ? 'Produto esgotado.'
              : 'Quantidade máxima em estoque.'
            : `${product.title} adicionado ao carrinho.`;
        return next;
      });
      setOpen(true);
      queueMicrotask(() => notify(message));
    },
    [notify],
  );

  const remove = useCallback((productId: number) => {
    setItems((current) => removeFromCart(current, productId));
  }, []);

  const setQuantity = useCallback((productId: number, quantity: number) => {
    setItems((current) => setCartQuantity(current, productId, quantity));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const reconcile = useCallback((products: Product[]) => {
    setItems((current) => {
      const next = reconcileCart(current, products);
      return cartsEqual(current, next) ? current : next;
    });
  }, []);

  const value = useMemo<CartApi>(
    () => ({
      items,
      open,
      notice,
      count: cartCount(items),
      subtotal: cartSubtotal(items),
      setOpen,
      add,
      remove,
      setQuantity,
      clear,
      reconcile,
    }),
    [items, open, notice, add, remove, setQuantity, clear, reconcile],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartApi {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart precisa do CartProvider');
  return value;
}
