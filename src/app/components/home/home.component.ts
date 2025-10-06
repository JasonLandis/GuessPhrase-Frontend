import { Component, HostListener, inject } from '@angular/core';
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

  public characters: string[][] = [[]];

  public cursor: [number, number] = [0, 0];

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
    for (let i = 0; i < words[0].length; i++) {
      this.characters[0].push('');
    }

    let line = 0;
    for (const word of words.slice(1)) {
      if (this.characters[line].length + 1 + word.length <= charsPerLineLimit) {
        this.characters[line].push(' ');
        for (let i = 0; i < word.length; i++) {
          this.characters[line].push('');
        }
      } else {
        line++;
        this.characters.push([]);
        for (let i = 0; i < word.length; i++) {
          this.characters[line].push('');
        }
      }
    }
  }

  private moveCursorBack(): void {
    if (this.cursor[1] > 0) {
      this.cursor[1]--;
      if (this.characters[this.cursor[0]][this.cursor[1]] === ' ') {
        this.cursor[1]--;
      }
    } else if (this.cursor[0] > 0) {
      this.cursor[0]--;
      this.cursor[1] = this.characters[this.cursor[0]].length - 1;
    }
    this.characters[this.cursor[0]][this.cursor[1]] = '';
  }

  private moveCursorForward(): void {
    if (this.cursor[1] < this.characters[this.cursor[0]].length - 1) {
      this.cursor[1]++;
      if (this.characters[this.cursor[0]][this.cursor[1]] === ' ') {
        this.cursor[1]++;
      }
    } else if (this.cursor[0] < this.characters.length - 1) {
      this.cursor[0]++;
      this.cursor[1] = 0;
    } else if (this.cursor[0] === this.characters.length - 1) {
      this.cursor[0] = this.characters.length;
      this.cursor[1] = 0;
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKey(e: KeyboardEvent): void {
    if (e.key === 'Backspace') {
      this.moveCursorBack();
      return;
    }
    
    if (!/^[A-Za-z]$/.test(e.key)) return;

    this.characters[this.cursor[0]][this.cursor[1]] = e.key;
    this.moveCursorForward();
  }
}
