import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { emptyCheckout, validateCheckout } from './checkout';
import type { CheckoutInput } from '../types';

export function fieldValidator(field: keyof CheckoutInput): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const draft: CheckoutInput = { ...emptyCheckout, [field]: String(control.value ?? '') };
    const message = validateCheckout(draft)[field];
    return message ? { message } : null;
  };
}
