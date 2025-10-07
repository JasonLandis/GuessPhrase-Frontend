import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-profile',
  imports: [],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  public username: string | null = null;

  constructor() {
    this.route.params.subscribe(params => {
      this.username = params['username'];
    });
  }

  public logout(): void {
    this.authService.logout().subscribe(() => {
      this.authService.removeUser();
      this.router.navigate(['/']);
    });
  }

  public addFriend(): void {
      return;
  }
}
