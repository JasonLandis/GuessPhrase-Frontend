import { Component, inject } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
  private authService = inject(AuthService);
  private router = inject(Router);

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
    this.authService.register(this.registerForm.value as TRegisterSchema)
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
    return this.registerForm.errors?.['zod'];
  }
}
