import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TTokenSchema } from '@jlandis1/guessphrase-shared';
import { AuthService } from '../auth.service';
import { returnErrorState } from '../../../utils/returnerrorstate';
import { TState } from '../../../models/state';

@Component({
  selector: 'app-verifyemail',
  imports: [],
  templateUrl: './verifyemail.component.html',
  styleUrl: './verifyemail.component.scss',
})
export class VerifyEmailComponent implements OnInit {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  public state: TState = { status: 'LOADING' };
  private body: TTokenSchema = {
    token: '',
  };

  public ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!token) {
      this.router.navigate(['/']);
      return;
    }

    this.body.token = token;

    this.authService.verifyEmail(this.body).subscribe({
      next: result => {
        this.authService.setUser(result);
        this.state = { status: 'SUCCESS', messages: ['Your email has been verified! You can leave this screen'] };
      },
      error: err => {
        this.state = returnErrorState(err);
      },
    });
  }
}
