import { Component, HostListener, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);

  public username: string | null = null;

  public dropdownOpen = false; // used for mobile dropdown toggle

  public ngOnInit(): void {
    this.authService.user$.subscribe(username => {
      this.username = username;
    });
  }

  public logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.authService.removeUser();
        this.router.navigate(['/']);
      },
      error: () => {
        this.authService.removeUser();
        this.router.navigate(['/']);
      },
    });
  }

  public toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
  }

  @HostListener('document:click', ['$event'])
  public closeDropdown(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.dropdown')) {
      this.dropdownOpen = false;
    }
  }
}
