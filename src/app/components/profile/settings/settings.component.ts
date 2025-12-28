import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth/auth.service';
import { TState } from '../../../models/state';
import { returnErrorState } from '../../../utils/returnerrorstate';

@Component({
  selector: 'app-settings',
  imports: [FormsModule],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  public emailVerified = false;
  public deleteAccountModalOpen = false;
  public confirmText = '';

  public stateVerifyEmail: TState = { status: 'EMPTY' };
  public stateDeleteAccount: TState = { status: 'EMPTY' };

  constructor() {
    const token = localStorage.getItem('accessToken');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      this.emailVerified = payload.email_verified;
    }
  }

  public sendEmailVerification(): void {
    this.stateVerifyEmail.status = 'LOADING';
    this.authService.sendEmailVerification().subscribe({
      next: () => {
        this.stateVerifyEmail = { status: 'SUCCESS', messages: ['The Email has been sent!'] };
      },
      error: err => {
        this.stateVerifyEmail = returnErrorState(err);
      },
    });
  }

  public deleteAccount(): void {
    this.stateDeleteAccount.status = 'LOADING';
    this.authService.deleteAccount().subscribe({
      next: () => {
        this.authService.removeUser();
        this.router.navigate(['/']);
      },
      error: err => {
        this.stateDeleteAccount = returnErrorState(err);
      },
    });
  }
}
