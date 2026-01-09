import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { usernameSchema, TUsernameSchema } from '@jlandis1/guessphrase-shared';
import { FriendsService } from './friends.service';
import { ProfileService } from '../profile.service';
import { TState } from '../../../models/state';
import { zodValidator, ControlsOf } from '../../../utils/zodvalidator';
import { returnErrorState } from '../../../utils/returnerrorstate';

@Component({
  selector: 'app-friends',
  imports: [FormsModule, ReactiveFormsModule],
  templateUrl: './friends.component.html',
  styleUrl: './friends.component.scss',
})
export class FriendsComponent implements OnInit {
  private friendsService = inject(FriendsService);
  private profileService = inject(ProfileService);

  public friends: string[] = [];
  public incomingRequests: string[] = [];

  public stateFriends: TState = { status: 'LOADING' };
  public stateIncomingRequests: TState = { status: 'LOADING' };

  public stateAddFriend: TState = { status: 'EMPTY' };
  public addFriendModalOpen = false;
  public triedSubmitAddFriend = false;
  public addFriendForm = new FormGroup<ControlsOf<TUsernameSchema>>(
    {
      username: new FormControl('', { nonNullable: true }),
    },
    { validators: [zodValidator(usernameSchema)] }
  );

  public stateRemoveFriend: TState = { status: 'EMPTY' };
  public removeFriendModalOpen = false;
  public friendToRemove = '';
  public confirmText = '';

  public stateAcceptOrDeclineRequest: TState = { status: 'EMPTY' };

  public ngOnInit(): void {
    this.profileService.getFriends().subscribe({
      next: result => {
        this.friends = result;
        this.stateFriends.status = 'EMPTY';
      },
      error: err => {
        this.stateFriends = returnErrorState(err);
      },
    });

    this.friendsService.getIncomingRequests().subscribe({
      next: result => {
        this.incomingRequests = result;
        this.stateIncomingRequests.status = 'EMPTY';
      },
      error: err => {
        this.stateIncomingRequests = returnErrorState(err);
      },
    });
  }

  public sendFriendRequest(): void {
    this.triedSubmitAddFriend = true;
    if (this.addFriendForm.invalid) return;
    this.stateAddFriend.status = 'LOADING';
    this.friendsService.sendFriendRequest(this.addFriendForm.value as TUsernameSchema).subscribe({
      next: () => {
        this.triedSubmitAddFriend = false;
        const friend = this.addFriendForm.value.username;
        this.addFriendForm.reset();
        this.stateAddFriend = { status: 'SUCCESS', messages: [`Request successfully sent to ${friend}`] };
      },
      error: err => {
        this.stateAddFriend = returnErrorState(err);
      },
    });
  }

  public removeFriend(): void {
    this.stateRemoveFriend.status = 'LOADING';
    if (this.confirmText === this.friendToRemove) {
      this.friendsService.removeFriend(this.friendToRemove).subscribe({
        next: () => {
          this.friends = this.friends.filter(u => u !== this.friendToRemove);
          this.friendToRemove = '';
          this.confirmText = '';
          this.removeFriendModalOpen = false;
          this.stateRemoveFriend.status = 'EMPTY';
        },
        error: err => {
          this.stateRemoveFriend = returnErrorState(err);
        },
      });
    }
  }

  public acceptFriendRequest(username: string): void {
    this.stateAcceptOrDeclineRequest.status = 'LOADING';
    this.addFriendForm.patchValue({ username });
    this.friendsService.sendFriendRequest(this.addFriendForm.value as TUsernameSchema).subscribe({
      next: () => {
        this.friends.push(username);
        this.incomingRequests = this.incomingRequests.filter(u => u !== username);
        this.addFriendForm.reset();
        this.stateAcceptOrDeclineRequest.status = 'EMPTY';
      },
      error: err => {
        this.stateAcceptOrDeclineRequest = returnErrorState(err);
      },
    });
  }

  public declineFriendRequest(username: string): void {
    this.stateAcceptOrDeclineRequest.status = 'LOADING';
    this.friendsService.declineFriendRequest({ username: username } as TUsernameSchema).subscribe({
      next: () => {
        this.incomingRequests = this.incomingRequests.filter(u => u !== username);
        this.stateAcceptOrDeclineRequest.status = 'EMPTY';
      },
      error: err => {
        this.stateAcceptOrDeclineRequest = returnErrorState(err);
      },
    });
  }

  public get zodErrorsAddFriend(): Record<string, string[]> | undefined {
    return this.addFriendForm.errors?.['zod'];
  }
}
