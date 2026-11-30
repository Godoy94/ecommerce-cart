import { cartSubtotal } from './cart';
import type { CartItem, CheckoutInput, Order } from '../types';

export const ORDERS_STORAGE_KEY = 'norte.orders.v1';

export function createOrderCode(now = new Date()): string {
  const time = now.getTime().toString(36).toUpperCase();
  const salt = Math.floor(Math.random() * 1296)
    .toString(36)
    .toUpperCase()
    .padStart(2, '0');
  return `NR-${time}-${salt}`;
}

export function buildOrder(items: CartItem[], customer: CheckoutInput, now = new Date()): Order {
  return {
    code: createOrderCode(now),
    createdAt: now.toISOString(),
    items,
    subtotal: cartSubtotal(items),
    customer,
  };
}

export function readOrders(): Record<string, Order> {
  if (typeof localStorage === 'undefined') return {};
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) ?? '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, Order>;
  } catch {
    return {};
  }
}

export function saveOrder(order: Order): void {
  const all = readOrders();
  all[order.code] = order;
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(all));
}

export function readOrder(code: string): Order | null {
  return readOrders()[code] ?? null;
}
