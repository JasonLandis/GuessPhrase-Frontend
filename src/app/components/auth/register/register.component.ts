import { Component, inject } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { TRegisterSchema, registerSchema } from '@jlandis1/guessphrase-shared';
import { AuthService } from '../auth.service';
import { zodValidator, ControlsOf } from '../../../utils/zodvalidator';
import { TState } from '../../../models/state';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: '../auth.components.scss',
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  public triedSubmit = false;
  public state: TState = { status: 'EMPTY' };

  public registerForm = new FormGroup<ControlsOf<TRegisterSchema>>(
    {
      username: new FormControl('', { nonNullable: true }),
      email: new FormControl('', { nonNullable: true }),
      password: new FormControl('', { nonNullable: true }),
      confirm_password: new FormControl('', { nonNullable: true }),
    },
    { validators: [zodValidator(registerSchema)] }
  );

  public register(): void {
    this.triedSubmit = true;
    if (this.registerForm.invalid) return;
    this.state.status = 'LOADING';
    this.authService
      .register(this.registerForm.value as TRegisterSchema)
      .pipe(finalize(() => (this.state.status = 'EMPTY')))
      .subscribe({
        next: (result: string) => {
          this.authService.setUser(result);
          this.router.navigate(['/']);
        },
        error: err => {
          this.state = { status: 'ERROR', errorMessages: err.error && typeof err.error === 'string' ? [err.error] : ['An unknown error occured'] };
        },
      });
  }

  public get zodErrors(): Record<string, string[]> | undefined {
    return this.registerForm.errors?.['zod'];
  }
}
