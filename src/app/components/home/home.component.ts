import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeService } from './home.service';
import { finalize, firstValueFrom } from 'rxjs';
import { TPhraseSchema } from '@jlandis1/guessphrase-shared';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private service = inject(HomeService);
  private authService = inject(AuthService);

  public today = new Date('2025-10-02');

  public phraseSchema: TPhraseSchema = {
    phrase_id: 0,
    phrase: '',
    hint: '',
    date: '',
    from_user: null,
    to_user: null
  };  

  public charsPerLineLimit = 10;
  public characters: string[][] = [[]];
  public cursor: [number, number] = [0, 0];

  public username: string | null = null;
  public submitLoading = false;
  public submissionErrors: string[] = [];

  public attempts: TPhraseSchema[] = [];
  public attemptsAccuracyMaps: string[][][] = [];

  public pageLoading = true;
  public pageError = '';
  public hintRevealed = false;

  public keyboard: string[][] = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
  ];

  constructor() {
    this.service
      .getGlobalPhrase(this.today.toLocaleDateString().replaceAll('/', '-'))
      .pipe(finalize(() => (this.pageLoading = false)))
      .subscribe({
        next: result => {
          this.phraseSchema = result;
          this.attempts.push({
            ...this.phraseSchema,
            phrase: ''
          });
          this.characters = this.convertPhraseToDisplayCharacters(result.phrase);
        },
        error: err => {
          if (err.error && typeof err.error === 'string') {
            this.pageError = err.error;
          } else {
            this.pageError = 'An unknown error occured';
          }
        },
      });

    this.authService.user$.subscribe(username => {
      this.username = username;
    });
  }

  public async submitAttempt(): Promise<void> {
    this.submitLoading = true;
    await this.validateAttempt();
    if (this.submissionErrors.length > 0) {
      this.submitLoading = false;
      return;
    }
    
    this.attempts[this.attempts.length - 1].phrase = this.convertDisplayCharactersToPhrase(this.characters);

    if (this.username) {
      this.service.submitAttempt(this.attempts[this.attempts.length - 1]).subscribe({
        error: (err) => {
            if (err.error && typeof err.error === 'string') {
              this.submissionErrors.push(err.error);
            } else {
              this.submissionErrors.push('The attempt could not be saved');
            }
          },
      })
    }

    this.checkPhraseAccuracy();

    this.attemptsAccuracyMaps.push([[]]);
    this.attempts.push({
      ...this.phraseSchema,
      phrase: ''
    })

    this.submitLoading = false;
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

  private async validateAttempt(): Promise<void> {
    this.submissionErrors = [];
    if (this.characters.flat().includes("")) {
      this.submissionErrors.push('The phrase is missing some characters');
      return;
    }

    const phrase = this.convertDisplayCharactersToPhrase(this.characters);
    if (phrase === this.phraseSchema.phrase) return;

    const words: string[] = [];

    for (const word of phrase.split(' ')) {
      if (!this.phraseSchema.phrase.split(' ').includes(word)) {
        words.push(word);
      }
    }

    try {
      const result = await firstValueFrom(this.service.validateWords(words));
      if (result.length > 0) {
        for (const word of result) {
          this.submissionErrors.push(`${word} is not a valid word`);
        }
      }
    } catch {
      this.submissionErrors.push('Something went wrong while validating the words');
    }
  }

  private checkPhraseAccuracy(): void {
    const wordAccuracyMap: string[][] = [];

    const attemptWords = this.attempts[this.attempts.length - 1].phrase.split(' ');
    const phraseWords = this.phraseSchema.phrase.split(' ');

    for (let i = 0; i < attemptWords.length; i++) {
      wordAccuracyMap.push([]);
    }

    for (let i = 0; i < attemptWords.length; i++) {
      for (let j = 0; j < attemptWords[i].length; j++) {
        if (attemptWords[i][j] === phraseWords[i][j]) {
          wordAccuracyMap[i][j] = 'green';
        } else if (phraseWords[i].includes(attemptWords[i][j])) {
          wordAccuracyMap[i][j] = 'yellow';
        } else if (orangeCheck(i, j, attemptWords, phraseWords)) {
          wordAccuracyMap[i][j] = 'orange';
        } else {
          wordAccuracyMap[i][j] = 'gray';
        }
      }
    }

    function orangeCheck(i: number, j: number, attemptWords: string[], phraseWords: string[]): boolean {
      for (let k = 0; k < phraseWords.length; k++) {
        if (phraseWords[k].includes(attemptWords[i][j]) && k !== i) {
          return true;
        }
      }

      return false;
    }

    const charactersAccuracyMap: string[][] = [wordAccuracyMap[0]];
    let line = 0;
    for (let i = 1; i < wordAccuracyMap.length; i++) {
      if (charactersAccuracyMap[charactersAccuracyMap.length - 1].length + 1 + wordAccuracyMap[i].length <= this.charsPerLineLimit) {
        charactersAccuracyMap[line].push(' ');
        for (let j = 0; j < wordAccuracyMap[i].length; j++) {
          charactersAccuracyMap[line].push(wordAccuracyMap[i][j]);
        }
      } else {
        line++;
        charactersAccuracyMap.push([]);
        for (let j = 0; j < wordAccuracyMap[i].length; j++) {
          charactersAccuracyMap[line].push(wordAccuracyMap[i][j]);
        }
      }
    }

    this.attemptsAccuracyMaps.push(charactersAccuracyMap);
  }

  private convertPhraseToDisplayCharacters(phrase: string): string[][] {
    const result: string[][] = [[]];
    const words: string[] = phrase.split(' ');
    for (let i = 0; i < words[0].length; i++) {
      result[0].push('');
    }

    let line = 0;
    for (const word of words.slice(1)) {
      if (result[line].length + 1 + word.length <= this.charsPerLineLimit) {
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

    if (e.key === 'Enter') {
      this.submitAttempt();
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
