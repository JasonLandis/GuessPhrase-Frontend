import { AbstractControl, ValidationErrors, ValidatorFn, FormControl } from '@angular/forms';
import type { ZodTypeAny } from '@jlandis1/guessphrase-shared';

export function zodValidator(schema: ZodTypeAny): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const result = schema.safeParse(control.value);
    if (result.success) return null;

    return {
      zod: result.error.flatten().fieldErrors,
    };
  };
}

export type ControlsOf<T> = {
  [K in keyof T]: FormControl<T[K]>;
};
