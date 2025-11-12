import { Component, inject } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { TLoginSchema, loginSchema } from '@jlandis1/guessphrase-shared';
import { AuthService } from '../auth.service';
import { zodValidator, ControlsOf } from '../../../utils/zodvalidator';
import { TState } from '../../../models/state';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: '../auth.components.scss',
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  public triedSubmit = false;
  public state: TState = { status: 'EMPTY' };

  public loginForm = new FormGroup<ControlsOf<TLoginSchema>>(
    {
      username: new FormControl('', { nonNullable: true }),
      password: new FormControl('', { nonNullable: true }),
    },
    { validators: [zodValidator(loginSchema)] }
  );

  public login(): void {
    this.triedSubmit = true;
    if (this.loginForm.invalid) return;
    this.state.status = 'LOADING';
    this.authService
      .login(this.loginForm.value as TLoginSchema)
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
    return this.loginForm.errors?.['zod'];
  }
}
