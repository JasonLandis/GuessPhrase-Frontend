import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StatsService } from './stats.service';
import { TUserStatsCollectionSchema } from '@jlandis1/guessphrase-shared';
import { TState } from '../../../models/state';

@Component({
  selector: 'app-stats',
  imports: [FormsModule],
  templateUrl: './stats.component.html',
  styleUrl: './stats.component.scss',
})
export class StatsComponent implements OnInit {
  private statsService = inject(StatsService);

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

  public dates: string[] = [];
  public selectedDate = '';

  public state: TState = { status: 'LOADING' };

  public ngOnInit(): void {
    for (let i = 363; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      this.dates.push(date.toISOString().substring(0, 10));
    }

    this.statsService.getStats().subscribe({
      next: (result: TUserStatsCollectionSchema) => {
        this.friends = Object.keys(result.phrases).slice(2);
        this.stats = result;
        this.state.status = 'EMPTY';
      },
      error: err => {
        this.state = {
          status: 'ERROR',
          messages: err.error && typeof err.error === 'string' ? [err.error] : ['An unknown error occured while retrieving your stats'],
        };
      },
    });
  }
}
