import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { PhraseComponent } from '../phrase/phrase.component';
import { CalendarComponent } from '../calendar/calendar.component';
import { HomeService } from './home.service';
import { TGlobalPhraseSchema, TUserPhraseSchema } from '@jlandis1/guessphrase-shared';
import { finalize } from 'rxjs';
import { TState } from '../../models/state';

@Component({
  selector: 'app-home',
  imports: [CommonModule, PhraseComponent, CalendarComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private service = inject(HomeService);
  private route = inject(ActivatedRoute);

  public date = '';
  public phraseUsername: string | null = null;

  public phraseSchema!: TGlobalPhraseSchema | TUserPhraseSchema;

  public state: TState = { status: 'LOADING' };

  constructor() {
    this.route.queryParamMap.subscribe(params => {
      const dateParam = params.get('date');
      if (dateParam) {
        this.date = dateParam;
      } else {
        const today = new Date();
        this.date = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
      }

      const usernameParam = params.get('username');
      if (usernameParam) {
        this.phraseUsername = usernameParam;
      }
    });
  }

  public ngOnInit(): void {
    if (this.phraseUsername) {
      this.service
        .getUserPhrase(this.date, this.phraseUsername)
        .pipe(finalize(() => (this.state.status = 'EMPTY')))
        .subscribe({
          next: (result: TUserPhraseSchema) => {
            this.phraseSchema = result;
          },
          error: err => {
            this.state = {
              status: 'ERROR',
              errorMessages:
                err.error && typeof err.error === 'string'
                  ? [err.error]
                  : [`An unknown error occured while fetching the phrase for ${this.date} created by ${this.phraseUsername}`],
            };
          },
        });
    } else {
      this.service
        .getGlobalPhrase(this.date)
        .pipe(finalize(() => (this.state.status = 'EMPTY')))
        .subscribe({
          next: (result: TGlobalPhraseSchema) => {
            this.phraseSchema = result;
          },
          error: err => {
            this.state = {
              status: 'ERROR',
              errorMessages:
                err.error && typeof err.error === 'string' ? [err.error] : [`An unknown error occured while fetching the phrase for ${this.date}`],
            };
          },
        });
    }
  }
}
