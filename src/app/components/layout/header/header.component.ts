import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private router = inject(Router);
  private authService = inject(AuthService);

  public username: string | null = null;

  constructor() {
    this.authService.user$.subscribe(username => {
      console.log(username);
      this.username = username;
    });
  }

  public logout(): void {
    this.authService.logout().subscribe(() => {
      this.authService.removeUser();
      this.router.navigate(['/']);
    });
  }
}
