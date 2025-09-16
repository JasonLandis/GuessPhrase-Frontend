import { Component, inject } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { TRegisterSchema, registerSchema } from '@jlandis1/guessphrase-shared';
import { AuthService } from '../auth.service';
import { zodValidator, ControlsOf } from '../../utils/zodvalidator';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: '../auth.components.scss',
})
export class RegisterComponent {
  private service = inject(AuthService);

  public triedSubmit = false;
  public serverError = "";
  public loading = false;

  public registerForm = new FormGroup<ControlsOf<TRegisterSchema>>(
    {
      username: new FormControl('', { nonNullable: true }),
      email: new FormControl('', { nonNullable: true }),
      password: new FormControl('', { nonNullable: true }),
      confirmPassword: new FormControl('', { nonNullable: true }),
    },
    { validators: [zodValidator(registerSchema)] }
  );

  public register(): void {
    this.triedSubmit = true;
    if (this.registerForm.invalid) return;
    this.loading = true;
    this.service.register(this.registerForm.value as TRegisterSchema)
      .pipe(
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (result) => localStorage.setItem('accessToken', result),
        error: (err) => this.serverError = err.error,
    });
  }

  public get zodErrors(): Record<string, string[]> | undefined {
    return this.registerForm.errors?.['zod'];
  }
}
