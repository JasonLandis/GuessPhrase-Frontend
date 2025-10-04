import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeService } from './home.service';
import { finalize } from 'rxjs';
import { TPhraseSchema } from '@jlandis1/guessphrase-shared';

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private service = inject(HomeService);

  public today = new Date('2025-10-02');

  public phraseSchema: TPhraseSchema = {
    phrase_id: 0,
    phrase: '',
    hint: '',
    date: '',
    from_user: null,
    to_user: null
  };

  public attempt: TPhraseSchema = this.phraseSchema;

  public phraseLines: string[] = [];

  public hintRevealed = false;

  public loading = true;
  public errorMessage = '';

  public keyboard: string[][] = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
  ];

  constructor() {
    this.service
      .getGlobalPhrase(this.today.toLocaleDateString().replaceAll('/', '-'))
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: result => {
          this.phraseSchema = result;
          this.createPhraseDisplay();
        },
        error: err => {
          if (err.error && typeof err.error === 'string') {
            this.errorMessage = err.error;
          } else {
            this.errorMessage = 'An unknown error occured';
          }
        },
      });
  }

  public revealHint(): void {
    this.hintRevealed = true;
  }

  public submitAttempt(): void {
    return;
  }

  private createPhraseDisplay(): void {
    const charsPerLineLimit = 10;
    const words: string[] = this.phraseSchema.phrase.split(' ');
    this.phraseLines.push(words[0]);

    for (const word of words.slice(1)) {
      if (this.phraseLines[this.phraseLines.length - 1].length + 1 + word.length <= charsPerLineLimit) {
        this.phraseLines[this.phraseLines.length - 1] += ' ' + word;
      } else {
        this.phraseLines.push(word);
      }
    }
  }
}
