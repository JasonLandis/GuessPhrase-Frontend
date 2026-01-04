import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PhraseComponent } from '../phrase/phrase.component';
import { HomeService } from './home.service';
import { AuthService } from '../auth/auth.service';
import { ProfileService } from '../profile/profile.service';
import { TPhraseSchema, dateSchema } from '@jlandis1/guessphrase-shared';
import { returnErrorState } from '../../utils/returnerrorstate';
import { TState } from '../../models/state';

@Component({
  selector: 'app-home',
  imports: [CommonModule, PhraseComponent, FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private service = inject(HomeService);
  private authService = inject(AuthService);
  private profileService = inject(ProfileService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  public date = ''; // yyyy-mm-dd
  public phraseUsername: string | null = null;
  public isAuthenticated = false;

  public statePhraseSchema: TState = { status: 'LOADING' };
  public phraseSchema: TPhraseSchema | null = null;

  public stateFriendsList: TState = { status: 'EMPTY' };
  public friends: string[] = [];
  public selectedFriend = '';

  public stateDateData: TState = { status: 'LOADING' };
  public dateData: Record<string, boolean> = {};

  public viewingDateModal = false;

  public months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  public weekdayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  public selectedMonthIndex = 0;
  public selectedYear = 0;
  public calendarDates: string[] = []; // [yyyy-mm-dd, yyyy-mm-dd]
  public dateString = ''; // December 25th, 2025

  public startYear = 2026;
  public today = new Date();
  public todayDate = ''; // yyyy-mm-dd

  public ngOnInit(): void {
    this.todayDate = new Date(this.today.getTime() - this.today.getTimezoneOffset() * 60000).toISOString().split('T')[0];

    this.route.queryParamMap.subscribe(params => {
      this.isAuthenticated = this.authService.isAuthenticated();
      this.statePhraseSchema.status = 'LOADING';
      this.phraseSchema = null;
      this.viewingDateModal = false;

      const dateParam = params.get('date');
      this.date = dateParam && dateSchema.safeParse({ date: dateParam }).success && dateParam <= this.todayDate ? dateParam : this.todayDate;

      const usernameParam = params.get('username');
      this.phraseUsername = usernameParam ?? null;

      if (this.date !== dateParam) {
        this.router.navigate([], {
          queryParams: { date: this.date },
          replaceUrl: true,
        });
      }

      this.selectedMonthIndex = +this.date.substring(5, 7) - 1;
      this.selectedYear = +this.date.substring(0, 4);
      this.dateString = `${this.months[+this.date.substring(5, 7) - 1]} ${+this.date.substring(8, 10)}, ${this.date.substring(0, 4)}`;
      this.setCalendarDisplay();

      if (this.isAuthenticated) {
        this.stateFriendsList.status = 'LOADING';
        this.profileService.getFriends().subscribe({
          next: result => {
            this.friends = result;
            this.stateFriendsList.status = 'EMPTY';
          },
          error: err => {
            this.stateFriendsList = returnErrorState(err);
          },
        });

        if (this.phraseUsername) {
          this.selectedFriend = this.phraseUsername;
          this.getUserDateData();
          this.service.getUserPhrase(this.date, this.phraseUsername).subscribe({
            next: (result: TPhraseSchema) => {
              this.phraseSchema = result;
              this.statePhraseSchema.status = 'EMPTY';
            },
            error: err => {
              this.statePhraseSchema = returnErrorState(err);
            },
          });
        } else {
          this.getGlobalDateData();
          this.service.getGlobalPhrase(this.date).subscribe({
            next: (result: TPhraseSchema) => {
              this.phraseSchema = result;
              this.statePhraseSchema.status = 'EMPTY';
            },
            error: err => {
              this.statePhraseSchema = returnErrorState(err);
            },
          });
        }
      } else {
        this.stateDateData.status = 'EMPTY';
        this.service.getGlobalPhrase(this.date).subscribe({
          next: (result: TPhraseSchema) => {
            this.phraseSchema = result;
            this.statePhraseSchema.status = 'EMPTY';
          },
          error: err => {
            this.statePhraseSchema = returnErrorState(err);
          },
        });
      }
    });
  }

  public navigateLeft(): void {
    this.selectedMonthIndex--;
    if (this.selectedMonthIndex === -1) {
      this.selectedMonthIndex = 11;
      this.selectedYear--;
    }
    this.setCalendarDisplay();
  }

  public navigateRight(): void {
    this.selectedMonthIndex++;
    if (this.selectedMonthIndex === 12) {
      this.selectedMonthIndex = 0;
      this.selectedYear++;
    }
    this.setCalendarDisplay();
  }

  public navigateToDate(date: string): void {
    this.router.navigate([], {
      queryParams: { date, username: this.selectedFriend || null },
    });
  }

  public updateCalendar() {
    if (this.selectedFriend === '') {
      this.getGlobalDateData();
    } else {
      this.getUserDateData();
    }
  }

  private getGlobalDateData(): void {
    this.stateDateData.status = 'LOADING';
    this.service.getGlobalDateData().subscribe({
      next: result => {
        this.dateData = result;
        this.stateDateData.status = 'EMPTY';
      },
      error: err => {
        this.stateDateData = returnErrorState(err);
      },
    });
  }

  private getUserDateData(): void {
    this.stateDateData.status = 'LOADING';
    this.service.getUserDateData(this.selectedFriend).subscribe({
      next: result => {
        this.dateData = result;
        this.stateDateData.status = 'EMPTY';
      },
      error: err => {
        this.stateDateData = returnErrorState(err);
      },
    });
  }

  private setCalendarDisplay(): void {
    this.calendarDates = [];
    const selectedMonthStart = new Date(this.selectedYear, this.selectedMonthIndex, 1);
    const selectedMonthEnd = new Date(this.selectedYear, this.selectedMonthIndex + 1, 0);

    const startingWeekday = selectedMonthStart.getDay();
    const endingDate = selectedMonthEnd.getDate();

    const monthString = this.selectedMonthIndex < 9 ? `0${this.selectedMonthIndex + 1}` : `${this.selectedMonthIndex + 1}`;

    let day = 1;
    for (let i = 0; i < 42; i++) {
      if (i >= startingWeekday && day <= endingDate) {
        this.calendarDates.push(day < 10 ? `${this.selectedYear}-${monthString}-0${day}` : `${this.selectedYear}-${monthString}-${day}`);
        day++;
      } else if (i === 28 || i === 35) {
        break;
      } else {
        this.calendarDates.push('');
      }
    }
  }
}
