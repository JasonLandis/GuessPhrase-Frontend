import { Component, inject, OnInit } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { TState } from '../../../models/state';
import { ControlsOf, zodValidator } from '../../../utils/zodvalidator';
import { returnErrorState } from '../../../utils/returnerrorstate';
import { resetPasswordSchema, TResetPasswordSchema } from '@jlandis1/guessphrase-shared';

@Component({
  selector: 'app-resetpassword',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './resetpassword.component.html',
  styleUrl: '../auth.components.scss',
})
export class ResetPasswordComponent implements OnInit {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  public state: TState = { status: 'EMPTY' };
  public token = '';
  public triedSubmit = false;
  public resetPasswordForm = new FormGroup<ControlsOf<TResetPasswordSchema>>(
    {
      token: new FormControl('', { nonNullable: true }),
      password: new FormControl('', { nonNullable: true }),
      confirm_password: new FormControl('', { nonNullable: true }),
    },
    { validators: [zodValidator(resetPasswordSchema)] }
  );

  public ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!token) {
      this.router.navigate(['/']);
      return;
    }

    this.token = token;
    this.resetPasswordForm.patchValue({ token: this.token });
  }

  public resetPassword(): void {
    this.triedSubmit = true;
    if (this.resetPasswordForm.invalid) return;
    this.state.status = 'LOADING';
    this.authService.resetPassword(this.resetPasswordForm.value as TResetPasswordSchema).subscribe({
      next: () => {
        this.state = { status: 'SUCCESS', messages: ['Your password has been reset. You can navigate back to the login screen!'] };
      },
      error: err => {
        this.state = returnErrorState(err);
      },
    });
  }

  public get zodErrors(): Record<string, string[]> | undefined {
    return this.resetPasswordForm.errors?.['zod'];
  }
}
