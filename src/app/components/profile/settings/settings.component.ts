import { Component, inject } from '@angular/core';
import { AuthService } from '../../auth/auth.service';
import { TState } from '../../../models/state';

@Component({
  selector: 'app-settings',
  imports: [],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  private authService = inject(AuthService);

  public state: TState = { status: 'EMPTY' };

  public sendEmailVerification(): void {
    this.state.status = 'LOADING';
    this.authService.sendEmailVerification().subscribe({
      next: () => {
        this.state.status = 'EMPTY';
      },
      error: err => {
        this.state = {
          status: 'ERROR',
          messages: err.error && typeof err.error === 'string' ? [err.error] : ['An unknown error occured while sending your email verification'],
        };
      },
    });
  }
}
