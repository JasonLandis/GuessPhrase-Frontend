import { Component, inject } from '@angular/core';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private authService = inject(AuthService);

  public username: string | null = null;

  constructor () {
    this.authService.user$.subscribe((username) => {
      this.username = username;
    })
  }
}
