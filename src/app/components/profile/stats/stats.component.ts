import { Component, HostListener, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StatsService } from './stats.service';
import { ProfileService } from '../profile.service';
import { AuthService } from '../../auth/auth.service';
import { TUserStatsCollectionSchema } from '@jlandis1/guessphrase-shared';
import { TState } from '../../../models/state';
import { returnErrorState } from '../../../utils/returnerrorstate';

@Component({
  selector: 'app-stats',
  imports: [FormsModule, RouterLink],
  templateUrl: './stats.component.html',
  styleUrl: './stats.component.scss',
})
export class StatsComponent implements OnInit {
  private statsService = inject(StatsService);
  private profileService = inject(ProfileService);
  private authService = inject(AuthService);

  public username = '';

  public stats: TUserStatsCollectionSchema = {
    phrases: {},
    attempts: {},
    solved_phrases: {},
    percentage_phrases_solved: {},
    average_attempts_for_solve: {},
    date_data: {},
  };

  public friends: string[] = [];
  public view = 'TOTAL';

  public dates: string[] = []; // ['yyyy-mm-dd']
  public selectedDate = ''; // 'yyyy-mm-dd'
  public selectedYear = new Date().getFullYear();
  public applicableYears: number[] = [];
  public firstDayIndex = 0; // Index of the first day of the year (0=Sun, 1=Mon, ...)

  public monthPrefixes = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  public weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  public tooltips: Record<string, string> = {};

  public displayLargeCalendar = window.innerWidth > 1000;
  public months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  public weekdayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  public selectedMonthIndex = 0;
  public calendarDates: string[] = []; // [yyyy-mm-dd, yyyy-mm-dd]
  public dateString = ''; // December 25th, 2025

  public today = new Date();

  public state: TState = { status: 'LOADING' };

  public ngOnInit(): void {
    this.authService.user$.subscribe(result => {
      this.username = result!;
    });

    const startYear = 2026;
    this.applicableYears = Array.from({ length: this.today.getFullYear() - startYear + 1 }, (_, i) => startYear + i);

    this.createDateGraph();

    const today = new Date();
    this.selectedDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
    this.selectedMonthIndex = +this.selectedDate.substring(5, 7) - 1;
    this.selectedYear = +this.selectedDate.substring(0, 4);
    this.dateString = `${this.months[+this.selectedDate.substring(5, 7) - 1]} ${+this.selectedDate.substring(8, 10)}, ${this.selectedDate.substring(0, 4)}`;
    this.setCalendarDisplay();

    this.statsService.getStats().subscribe({
      next: (result: TUserStatsCollectionSchema) => {
        this.stats = result;
        this.getFriends();
      },
      error: err => {
        this.state = returnErrorState(err);
      },
    });
  }

  public createDateGraph(): void {
    const start = new Date(this.selectedYear, 0, 1);
    this.firstDayIndex = start.getDay();
    const nextYear = new Date(this.selectedYear + 1, 0, 1);
    for (let d = start; d < nextYear; d.setDate(d.getDate() + 1)) {
      this.dates.push(d.toISOString().slice(0, 10));
      this.tooltips[d.toISOString().slice(0, 10)] = d.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
  }

  public getFriends(): void {
    this.profileService.getFriends().subscribe({
      next: result => {
        this.friends = result;
        this.state.status = 'EMPTY';
      },
      error: err => {
        this.state = returnErrorState(err);
      },
    });
  }

  public formatAsUnsolved(phrase: string): string {
    let result = '';
    for (let i = 0; i < phrase.length; i++) {
      if (phrase[i] !== ' ') {
        result += '\u2011';
      } else {
        result += ' ';
      }
    }

    return result;
  }

  public navigateLeft(): void {
    this.selectedMonthIndex--;
    if (this.selectedMonthIndex === -1) {
      this.selectedMonthIndex = 11;
      this.selectedYear--;
      this.createDateGraph();
    }
    this.setCalendarDisplay();
  }

  public navigateRight(): void {
    this.selectedMonthIndex++;
    if (this.selectedMonthIndex === 12) {
      this.selectedMonthIndex = 0;
      this.selectedYear++;
      this.createDateGraph();
    }
    this.setCalendarDisplay();
  }

  public setCalendarDisplay(): void {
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

  @HostListener('window:resize')
  adjustCalendarDisplay(): void {
    this.displayLargeCalendar = window.innerWidth > 1000;
  }
}
