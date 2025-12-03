import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CalendarService } from './calendar.service';
import { AuthService } from '../auth/auth.service';
import { returnErrorState } from '../../utils/returnerrorstate';
import { TState } from '../../models/state';

@Component({
  selector: 'app-calendar',
  imports: [CommonModule, FormsModule],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.scss',
})
export class CalendarComponent implements OnInit {
  @Input({ required: true }) public date!: string;
  @Input() public phraseUsername: string | null = null;

  private calendarService = inject(CalendarService);
  private router = inject(Router);
  private authService = inject(AuthService);

  public months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  public weekdayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  public selectedMonthIndex = 0;
  public selectedYear = 0;
  public calendarDates: string[] = [];

  public earliestDate = '2025-01-01';
  public today = new Date();

  public viewingDateModal = false;

  public stateFriendsList: TState = { status: 'EMPTY' };
  public friends: string[] = [];
  public selectedFriend = '';

  public stateDateData: TState = { status: 'LOADING' };
  public dateData: Record<string, boolean> = {};

  public completedSolveDate = '';

  constructor() {
    this.calendarService.solvedDate$.subscribe(date => {
      this.completedSolveDate = date;
    });
  }

  public ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.stateFriendsList.status = 'LOADING';
      this.calendarService.getFriends().subscribe({
        next: result => {
          this.friends = result;
          this.stateFriendsList.status = 'EMPTY';
        },
        error: err => {
          this.stateFriendsList = returnErrorState(err);
        },
      });
    }

    this.selectedMonthIndex = +this.date.substring(5, 7) - 1;
    this.selectedYear = +this.date.substring(0, 4);

    if (this.authService.isAuthenticated() && this.phraseUsername !== null) {
      this.selectedFriend = this.phraseUsername;
      this.getUserDateData();
    } else {
      this.getGlobalDateData();
    }

    this.setCalendarDisplay();
  }

  public left(): void {
    this.selectedMonthIndex--;
    if (this.selectedMonthIndex === -1) {
      this.selectedMonthIndex = 11;
      this.selectedYear--;
    }

    this.setCalendarDisplay();
  }

  public right(): void {
    this.selectedMonthIndex++;
    if (this.selectedMonthIndex === 12) {
      this.selectedMonthIndex = 0;
      this.selectedYear++;
    }

    this.setCalendarDisplay();
  }

  public navigateTo(date: string): void {
    this.router
      .navigate(
        [],
        this.selectedFriend !== ''
          ? {
              queryParams: { date, username: this.selectedFriend },
            }
          : {
              queryParams: { date },
            }
      )
      .then(() => {
        window.location.reload();
      });
  }

  public updateCalendar(event: Event) {
    this.selectedFriend = (event.target as HTMLSelectElement).value;
    if (this.selectedFriend === '') {
      this.getGlobalDateData();
    } else {
      this.getUserDateData();
    }
  }

  private getGlobalDateData(): void {
    this.calendarService.getGlobalDateData().subscribe({
      next: result => {
        this.dateData = result;
        this.stateDateData = { status: 'EMPTY' };
      },
      error: err => {
        this.stateDateData = returnErrorState(err);
      },
    });
  }

  private getUserDateData(): void {
    this.calendarService.getUserDateData(this.selectedFriend).subscribe({
      next: result => {
        this.dateData = result;
        this.stateDateData = { status: 'EMPTY' };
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
