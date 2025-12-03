import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TTokenSchema } from '@jlandis1/guessphrase-shared';
import { AuthService } from '../auth.service';
import { returnErrorState } from '../../../utils/returnerrorstate';
import { TState } from '../../../models/state';

@Component({
  selector: 'app-verifyemail',
  imports: [],
  templateUrl: './verifyemail.component.html',
  styleUrl: '../auth.components.scss',
})
export class VerifyEmailComponent implements OnInit {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);

  public state: TState = { status: 'LOADING' };
  private body: TTokenSchema = {
    token: '',
  };

  constructor() {
    this.route.queryParamMap.subscribe(params => {
      const tokenParam = params.get('token');
      if (tokenParam) {
        this.body.token = tokenParam;
      }
    });
  }

  public ngOnInit(): void {
    this.authService.verifyEmail(this.body).subscribe({
      next: () => {
        this.state = { status: 'SUCCESS', messages: ['Your email has been verified! You can leave this screen'] };
      },
      error: err => {
        this.state = returnErrorState(err);
      },
    });
  }
}
