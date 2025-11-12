import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../auth/auth.service';
import { FriendsService } from './friends.service';
import { TState } from '../../../models/state';

@Component({
  selector: 'app-friends',
  imports: [],
  templateUrl: './friends.component.html',
  styleUrl: './friends.component.scss',
})
export class FriendsComponent implements OnInit {
  private authService = inject(AuthService);
  private friendsService = inject(FriendsService);

  public username: string | null = null;
  public friends: string[] = [];
  public state: TState = { status: 'LOADING' };

  constructor() {
    this.authService.user$.subscribe(username => {
      this.username = username;
    });
  }

  public ngOnInit(): void {
    this.friendsService.getFriends().subscribe({
      next: friends => {
        this.friends = friends;
        this.state.status = 'EMPTY';
      },
      error: err => {
        this.state = { status: 'ERROR', errorMessages: err.error && typeof err.error === 'string' ? [err.error] : ['An unkown error occured'] };
      },
    });
  }
}
