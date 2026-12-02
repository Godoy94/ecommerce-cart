import { beforeEach, describe, expect, it } from 'vitest';
import type { CartItem, CheckoutInput } from '../types';
import { buildOrder, ORDERS_STORAGE_KEY, readOrder, readOrders, saveOrder } from './orders';

const customer: CheckoutInput = {
  name: 'Ana Silva',
  email: 'ana@norte.dev',
  cpf: '529.982.247-25',
  cep: '01310-100',
  street: 'Avenida Paulista',
  number: '1000',
  complement: '',
  neighborhood: 'Bela Vista',
  city: 'São Paulo',
  state: 'SP',
  payment: 'pix',
};

const items: CartItem[] = [
  { productId: 86, title: 'Camisa', price: 108, thumbnail: 's.webp', stock: 2, quantity: 2 },
];

beforeEach(() => localStorage.clear());

describe('pedidos', () => {
  it('monta o pedido com subtotal e código no formato da loja', () => {
    const now = new Date('2026-03-01T12:00:00.000Z');
    const order = buildOrder(items, customer, now);
    expect(order.code).toMatch(/^NR-[0-9A-Z]+-[0-9A-Z]{2}$/);
    expect(order.createdAt).toBe(now.toISOString());
    expect(order.subtotal).toBe(216);
    expect(order.items).toEqual(items);
    expect(order.customer).toBe(customer);
  });

  it('grava, relê e ignora armazenamento inválido', () => {
    const first = buildOrder(items, customer, new Date('2026-03-01T12:00:00.000Z'));
    const second = buildOrder(
      [{ ...items[0], productId: 1, quantity: 1 }],
      customer,
      new Date('2026-03-02T12:00:00.000Z'),
    );
    saveOrder(first);
    saveOrder(second);
    expect(readOrder(first.code)).toEqual(first);
    expect(readOrder('NR-NAO-EXISTE')).toBeNull();
    expect(Object.keys(readOrders()).sort()).toEqual([first.code, second.code].sort());

    localStorage.setItem(ORDERS_STORAGE_KEY, '{');
    expect(readOrders()).toEqual({});
    localStorage.setItem(ORDERS_STORAGE_KEY, '[]');
    expect(readOrders()).toEqual({});
    localStorage.setItem(ORDERS_STORAGE_KEY, 'null');
    expect(readOrders()).toEqual({});
  });
});
