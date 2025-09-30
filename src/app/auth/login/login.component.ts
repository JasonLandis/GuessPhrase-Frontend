import { Component, inject } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { TLoginSchema, loginSchema } from '@jlandis1/guessphrase-shared';
import { AuthService } from '../auth.service';
import { zodValidator, ControlsOf } from '../../utils/zodvalidator';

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
  public serverError = "";
  public loading = false;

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
    this.loading = true;
    this.authService.login(this.loginForm.value as TLoginSchema)
      .pipe(
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (result) => {
          this.authService.setUser(result);
          this.router.navigate(['/']);
        },
        error: (err) => {
          if (err.error && typeof err.error === 'string') {
            this.serverError = err.error;
          }
          else {
            this.serverError = "An unkown error occured";
          }
        }
    });
  }

  public get zodErrors(): Record<string, string[]> | undefined {
    return this.loginForm.errors?.['zod'];
  }
}
