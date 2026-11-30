import { z } from 'zod';
import { validateCheckout } from './checkout';
import type { CheckoutInput } from '../types';

export const checkoutSchema = z
  .object({
    name: z.string(),
    email: z.string(),
    cpf: z.string(),
    cep: z.string(),
    street: z.string(),
    number: z.string(),
    complement: z.string(),
    neighborhood: z.string(),
    city: z.string(),
    state: z.string(),
    payment: z.string(),
  })
  .superRefine((value, ctx) => {
    const errors = validateCheckout(value);
    for (const field of Object.keys(errors) as (keyof CheckoutInput)[]) {
      const message = errors[field];
      if (!message) continue;
      ctx.addIssue({ code: 'custom', path: [field], message });
    }
  });
