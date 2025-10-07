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

  public attempt: TPhraseSchema = {
    ...this.phraseSchema,
    phrase: ''
  };

  public characters: string[][] = [[]];
  public cursor: [number, number] = [0, 0];

  public validationErrors: string[] = [];

  public loading = true;
  public errorMessage = '';
  public hintRevealed = false;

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
          this.characters = this.convertPhraseToDisplayCharacters(result.phrase);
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
    this.validateAttempt();
    if (this.validationErrors.length > 0) {
      return;
    }

    this.attempt.phrase = this.convertDisplayCharactersToPhrase(this.characters);
  }  

  public moveCursorBack(del?: boolean): void {
    if (del && this.cursor[0] === this.characters.length - 1 && this.cursor[1] === this.characters[this.cursor[0]].length - 1) {
      this.characters[this.cursor[0]][this.cursor[1]] = '';
    }
    if (this.cursor[1] > 0) {
      this.cursor[1]--;
      if (this.characters[this.cursor[0]][this.cursor[1]] === ' ') {
        this.cursor[1]--;
      }
    } else if (this.cursor[0] > 0) {
      this.cursor[0]--;
      this.cursor[1] = this.characters[this.cursor[0]].length - 1;
    }
    if (del) this.characters[this.cursor[0]][this.cursor[1]] = '';
  }

  public moveCursorForward(key?: string): void {
    if (key) this.characters[this.cursor[0]][this.cursor[1]] = key;
    if (this.cursor[1] < this.characters[this.cursor[0]].length - 1) {
      this.cursor[1]++;
      if (this.characters[this.cursor[0]][this.cursor[1]] === ' ') {
        this.cursor[1]++;
      }
    } else if (this.cursor[0] < this.characters.length - 1) {
      this.cursor[0]++;
      this.cursor[1] = 0;
    }
  }

  private validateAttempt(): void {
    this.validationErrors = [];
    if (this.characters.flat().includes("")) {
      this.validationErrors.push('The phrase is missing some characters...');
      return;
    }
  }

  private convertPhraseToDisplayCharacters(phrase: string): string[][] {
    const result: string[][] = [[]];
    const charsPerLineLimit = 10;
    const words: string[] = phrase.split(' ');
    for (let i = 0; i < words[0].length; i++) {
      result[0].push('');
    }

    let line = 0;
    for (const word of words.slice(1)) {
      if (result[line].length + 1 + word.length <= charsPerLineLimit) {
        result[line].push(' ');
        for (let i = 0; i < word.length; i++) {
          result[line].push('');
        }
      } else {
        line++;
        result.push([]);
        for (let i = 0; i < word.length; i++) {
          result[line].push('');
        }
      }
    }

    return result;
  }

  private convertDisplayCharactersToPhrase(displayCharacters: string[][]): string {
    let result = '';
    for (let i = 0; i < displayCharacters.length; i++) {
      if (i > 0) result += ' ';
      for (let j = 0; j < displayCharacters[i].length; j++) {
        result += displayCharacters[i][j];
      }
    }

    return result;
  }

  @HostListener('window:keydown', ['$event'])
  handleKey(e: KeyboardEvent): void {
    if (e.key === 'Backspace' || e.key === 'ArrowLeft') {
      this.moveCursorBack(e.key === 'Backspace' ? true : false);
      return;
    }

    if (e.key === ' ' || e.key === 'ArrowRight') {
      this.moveCursorForward();
      return;
    }

    if (e.key === 'Delete') {
      this.characters[this.cursor[0]][this.cursor[1]] = '';
      return;
    }

    if (!/^[A-Za-z]$/.test(e.key)) return;
    
    this.moveCursorForward(e.key);
  }

  @HostListener('window:click', ['$event'])
  handleClick(e: MouseEvent): void {
    if ((e.target as HTMLDivElement).classList.contains('letter')) {
      this.cursor[0] = +(e.target as HTMLDivElement).id[0];
      this.cursor[1] = +(e.target as HTMLDivElement).id[1];
    }
  }
}
