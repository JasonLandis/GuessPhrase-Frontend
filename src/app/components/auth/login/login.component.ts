import { Component, inject } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TEmailSchema, TLoginSchema, emailSchema, loginSchema } from '@jlandis1/guessphrase-shared';
import { AuthService } from '../auth.service';
import { zodValidator, ControlsOf } from '../../../utils/zodvalidator';
import { returnErrorState } from '../../../utils/returnerrorstate';
import { TState } from '../../../models/state';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: '../auth.components.scss',
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  public viewingForm: 'LOGIN' | 'SEND_RESET_PASSWORD' = 'LOGIN';

  public stateLogin: TState = { status: 'EMPTY' };
  public triedSubmitLogin = false;
  public loginForm = new FormGroup<ControlsOf<TLoginSchema>>(
    {
      email: new FormControl('', { nonNullable: true }),
      password: new FormControl('', { nonNullable: true }),
    },
    { validators: [zodValidator(loginSchema)] }
  );

  public stateSendResetPassword: TState = { status: 'EMPTY' };
  public triedSubmitSendResetPassword = false;
  public sendResetPasswordForm = new FormGroup<ControlsOf<TEmailSchema>>(
    {
      email: new FormControl('', { nonNullable: true }),
    },
    { validators: [zodValidator(emailSchema)] }
  );

  public login(): void {
    this.triedSubmitLogin = true;
    if (this.loginForm.invalid) return;
    this.stateLogin.status = 'LOADING';
    this.authService.login(this.loginForm.value as TLoginSchema).subscribe({
      next: (result: string) => {
        this.authService.setUser(result);
        this.router.navigate(['/']);
      },
      error: err => {
        this.stateLogin = returnErrorState(err);
      },
    });
  }

  public sendResetPassword(): void {
    this.triedSubmitSendResetPassword = true;
    if (this.sendResetPasswordForm.invalid) return;
    this.stateSendResetPassword.status = 'LOADING';
    this.authService.sendResetPassword(this.sendResetPasswordForm.value as TEmailSchema).subscribe({
      next: () => {
        this.stateSendResetPassword = {
          status: 'SUCCESS',
          messages: ['The email to reset your password has been sent successfully. Check your inbox!'],
        };
      },
      error: err => {
        this.stateSendResetPassword = returnErrorState(err);
      },
    });
  }

  public get zodErrorsLogin(): Record<string, string[]> | undefined {
    return this.loginForm.errors?.['zod'];
  }

  public get zodErrorsSendResetPassword(): Record<string, string[]> | undefined {
    return this.sendResetPasswordForm.errors?.['zod'];
  }
}
