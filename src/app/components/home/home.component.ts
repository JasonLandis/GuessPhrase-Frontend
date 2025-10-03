import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeService } from './home.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private service = inject(HomeService);

  public today = new Date('2025-10-02');
  public phrase = '';

  public loading = true;
  public errorMessage = '';

  constructor() {
    this.service
      .getGlobalPhrase(this.today.toLocaleDateString().replaceAll('/', '-'))
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: result => {
          this.phrase = result.phrase;
        },
        error: err => {
          if (err.error && typeof err.error === 'string') {
            this.errorMessage = err.error;
          } else {
            this.errorMessage = 'An unknown error occured';
          }
        },
      });
  }
}
