import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PhraseComponent } from '../phrase/phrase.component';
import { CalendarComponent } from '../calendar/calendar.component';
import { HomeService } from './home.service';
import { TPhraseSchema, dateSchema } from '@jlandis1/guessphrase-shared';
import { returnErrorState } from '../../utils/returnerrorstate';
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
  private router = inject(Router);

  public date = '';
  public phraseUsername: string | null = null;

  public phraseSchema!: TPhraseSchema;

  public state: TState = { status: 'LOADING' };

  constructor() {
    const today = new Date();
    const todayString = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
    this.route.queryParamMap.subscribe(params => {
      const dateParam = params.get('date');
      if (dateParam && dateSchema.safeParse({ date: dateParam }).success && dateParam <= todayString) {
        this.date = dateParam;
      } else {
        this.date = todayString;
        this.router.navigate([], { queryParams: { date: todayString } });
      }

      const usernameParam = params.get('username');
      if (usernameParam) {
        this.phraseUsername = usernameParam;
      }
    });
  }

  public ngOnInit(): void {
    if (this.phraseUsername) {
      this.service.getUserPhrase(this.date, this.phraseUsername).subscribe({
        next: (result: TPhraseSchema) => {
          this.phraseSchema = result;
          this.state.status = 'EMPTY';
        },
        error: err => {
          this.state = returnErrorState(err);
        },
      });
    } else {
      this.service.getGlobalPhrase(this.date).subscribe({
        next: (result: TPhraseSchema) => {
          this.phraseSchema = result;
          this.state.status = 'EMPTY';
        },
        error: err => {
          this.state = returnErrorState(err);
        },
      });
    }
  }
}
