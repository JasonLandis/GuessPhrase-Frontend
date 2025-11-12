import { Component, HostListener, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TGlobalPhraseSchema, TUserPhraseSchema } from '@jlandis1/guessphrase-shared';
import { firstValueFrom } from 'rxjs';
import { PhraseService } from './phrase.service';
import { AuthService } from '../auth/auth.service';
import { TState } from '../../models/state';

@Component({
  selector: 'app-phrase',
  imports: [CommonModule],
  templateUrl: './phrase.component.html',
  styleUrl: './phrase.component.scss',
})
export class PhraseComponent implements OnInit {
  private service = inject(PhraseService);
  private authService = inject(AuthService);

  @Input({ required: true }) public phraseSchema!: TGlobalPhraseSchema | TUserPhraseSchema;

  public attempts: string[] = [];
  public attemptCharacters: string[][][] = [];
  public attemptAccuracyMaps: string[][][] = [];
  public cursor: [number, number, number] = [0, 0, 0]; // attempt, line, character; 0 indexed

  public letterColorMaps: Record<string, string>[] = [{}];
  public selectedColorMap = 0;

  public username: string | null = null;
  public hintRevealed = false;
  public solved = false;

  public loadingAttemptsState: TState = { status: 'LOADING' };
  public submissionState: TState = { status: 'EMPTY' };

  public keyboard: string[][] = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
  ];

  private CHARS_PER_LINE_LIMIT = 10;

  constructor() {
    this.authService.user$.subscribe(username => {
      this.username = username;
    });
  }

  public ngOnInit(): void {
    for (let i = 0; i < this.phraseSchema.phrase.split(' ').length; i++) {
      this.letterColorMaps.push({});
    }
    if (this.username) {
      this.service.getPhraseAttempts(this.phraseSchema.phrase_id).subscribe({
        next: (result: string[]) => {
          this.attempts = result;
          if (this.attempts.length > 0) {
            for (const phrase of this.attempts) {
              this.attemptCharacters.push(this.convertPhraseToDisplayCharacters(phrase, false));
              this.attemptAccuracyMaps.push(this.checkPhraseAccuracy(phrase, this.phraseSchema.phrase));
            }
            if (this.attempts[this.attempts.length - 1] === this.phraseSchema.phrase) {
              this.solved = true;
            } else {
              this.attempts.push('');
              this.attemptCharacters.push(this.convertPhraseToDisplayCharacters(this.phraseSchema.phrase, true));
              this.cursor[0] = this.attempts.length - 1;
            }
          } else {
            this.attempts.push('');
            this.attemptCharacters.push(this.convertPhraseToDisplayCharacters(this.phraseSchema.phrase, true));
            this.cursor[0] = this.attempts.length - 1;
          }
          this.loadingAttemptsState = { status: 'EMPTY' };
        },
        error: err => {
          this.attempts.push('');
          this.attemptCharacters.push(this.convertPhraseToDisplayCharacters(this.phraseSchema.phrase, true));
          this.loadingAttemptsState = { status: 'ERROR', errorMessages: [err] };
          this.loadingAttemptsState = {
            status: 'ERROR',
            errorMessages:
              err.error && typeof err.error === 'string' ? [err.error] : ['An unknown error occured while retrieving your previous attempts'],
          };
        },
      });
    } else {
      this.attempts.push('');
      this.attemptCharacters.push(this.convertPhraseToDisplayCharacters(this.phraseSchema.phrase, true));
      this.loadingAttemptsState = { status: 'EMPTY' };
    }
  }

  public async submitAttempt(): Promise<void> {
    this.submissionState.status = 'LOADING';
    this.submissionState = await this.validateAttempt(this.attemptCharacters[this.cursor[0]], this.phraseSchema.phrase);
    if (this.submissionState.status === 'ERROR') {
      return;
    }

    this.submissionState = { status: 'EMPTY' };

    this.attempts[this.cursor[0]] = this.convertDisplayCharactersToPhrase(this.attemptCharacters[this.cursor[0]]);

    if (this.username) {
      this.service.submitAttempt({ phrase_id: this.phraseSchema.phrase_id, phrase: this.attempts[this.cursor[0]] }).subscribe({
        error: err => {
          this.submissionState = {
            status: 'ERROR',
            errorMessages: err.error && typeof err.error === 'string' ? [err.error] : ['There was an error saving your attempt'],
          };
        },
      });
    }

    this.attemptAccuracyMaps.push(this.checkPhraseAccuracy(this.attempts[this.cursor[0]], this.phraseSchema.phrase));

    if (this.attempts[this.cursor[0]] === this.phraseSchema.phrase) {
      this.solved = true;
      return;
    }

    this.attempts.push('');
    this.attemptCharacters.push(this.convertPhraseToDisplayCharacters(this.phraseSchema.phrase, true));
    this.cursor[0]++;
    this.cursor[1] = 0;
    this.cursor[2] = 0;
  }

  public moveCursorBack(del: boolean): void {
    if (
      del &&
      this.cursor[1] === this.attemptCharacters[this.cursor[0]].length - 1 &&
      this.cursor[2] === this.attemptCharacters[this.cursor[0]][this.cursor[1]].length - 1
    ) {
      this.attemptCharacters[this.cursor[0]][this.cursor[1]][this.cursor[2]] = '';
    }
    if (this.cursor[2] > 0) {
      this.cursor[2]--;
      if (this.attemptCharacters[this.cursor[0]][this.cursor[1]][this.cursor[2]] === ' ') {
        this.cursor[2]--;
      }
    } else if (this.cursor[1] > 0) {
      this.cursor[1]--;
      this.cursor[2] = this.attemptCharacters[this.cursor[0]][this.cursor[1]].length - 1;
    }
    if (del) this.attemptCharacters[this.cursor[0]][this.cursor[1]][this.cursor[2]] = '';
  }

  public moveCursorForward(key?: string): void {
    if (key) this.attemptCharacters[this.cursor[0]][this.cursor[1]][this.cursor[2]] = key;
    if (this.cursor[2] < this.attemptCharacters[this.cursor[0]][this.cursor[1]].length - 1) {
      this.cursor[2]++;
      if (this.attemptCharacters[this.cursor[0]][this.cursor[1]][this.cursor[2]] === ' ') {
        this.cursor[2]++;
      }
    } else if (this.cursor[1] < this.attemptCharacters[this.cursor[0]].length - 1) {
      this.cursor[1]++;
      this.cursor[2] = 0;
    }
  }

  public changeSelectedColorMap(direction: 'left' | 'right'): void {
    if (direction === 'left') {
      if (this.selectedColorMap > 0) {
        this.selectedColorMap--;
      } else {
        this.selectedColorMap = this.letterColorMaps.length - 1;
      }
    } else {
      if (this.selectedColorMap < this.letterColorMaps.length - 1) {
        this.selectedColorMap++;
      } else {
        this.selectedColorMap = 0;
      }
    }
  }

  private async validateAttempt(characters: string[][], phrase: string): Promise<TState> {
    if (characters.flat().includes('')) {
      return { status: 'ERROR', errorMessages: ['The phrase is missing some characters'] };
    }

    const attemptPhrase = this.convertDisplayCharactersToPhrase(characters);
    if (attemptPhrase === phrase) {
      this.solved = true;
      return { status: 'EMPTY' };
    }

    const attemptWords: string[] = [];
    const validWords = phrase.split(' ');

    for (const word of attemptPhrase.split(' ')) {
      if (!validWords.includes(word)) {
        attemptWords.push(word);
      }
    }

    try {
      const result = await firstValueFrom(this.service.validateWords({ words: attemptWords }));

      if (result.length === attemptWords.length) {
        return { status: 'LOADING' };
      }

      const invalidWordErrors = attemptWords.filter(word => !result.includes(word)).map(word => `${word} is not a valid word`);

      return { status: 'ERROR', errorMessages: invalidWordErrors };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      return {
        status: 'ERROR',
        errorMessages: err.error && typeof err.error === 'string' ? [err.error] : ['There was an error saving your attempt'],
      };
    }
  }

  private checkPhraseAccuracy(attemptPhrase: string, validPhrase: string): string[][] {
    const wordAccuracyMap: string[][] = [];

    const attemptWords = attemptPhrase.split(' ');
    const phraseWords = validPhrase.split(' ');

    for (let i = 0; i < attemptWords.length; i++) {
      wordAccuracyMap.push([]);
    }

    for (let i = 0; i < attemptWords.length; i++) {
      for (let j = 0; j < attemptWords[i].length; j++) {
        const attemptLetter = attemptWords[i][j].toUpperCase();
        const phraseLetter = phraseWords[i][j].toUpperCase();

        if (attemptLetter === phraseLetter) {
          wordAccuracyMap[i][j] = 'green';
          this.letterColorMaps[0][attemptLetter] = 'green';
          this.letterColorMaps[i + 1][attemptLetter] = 'green';
          continue;
        }

        if (phraseWords[i].toUpperCase().includes(attemptLetter)) {
          wordAccuracyMap[i][j] = 'yellow';
          if (this.letterColorMaps[0][attemptLetter] !== 'green') {
            this.letterColorMaps[0][attemptLetter] = 'yellow';
          }
          if (this.letterColorMaps[i + 1][attemptLetter] !== 'green') {
            this.letterColorMaps[i + 1][attemptLetter] = 'yellow';
          }
          continue;
        }

        if (orangeCheck(i, j, attemptWords, phraseWords)) {
          wordAccuracyMap[i][j] = 'orange';
          if (!['green', 'yellow'].includes(this.letterColorMaps[0][attemptLetter])) {
            this.letterColorMaps[0][attemptLetter] = 'orange';
          }

          for (let k = 1; k < this.letterColorMaps.length; k++) {
            if (k === i + 1) {
              this.letterColorMaps[k][attemptLetter] = 'gray';
            } else if (!['green', 'yellow', 'gray'].includes(this.letterColorMaps[k][attemptLetter])) {
              this.letterColorMaps[k][attemptLetter] = 'purple';
            }
          }
          continue;
        }

        wordAccuracyMap[i][j] = 'gray';
        this.letterColorMaps[0][attemptLetter] = 'gray';
        for (let k = 1; k < this.letterColorMaps.length; k++) {
          this.letterColorMaps[k][attemptLetter] = 'gray';
        }
      }

      const allGreen = wordAccuracyMap[i].every(c => c === 'green');
      if (allGreen) {
        const wordMap = this.letterColorMaps[i + 1];
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

        for (const letter of alphabet) {
          wordMap[letter] = wordMap[letter] === 'green' ? 'green' : 'gray';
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
      if (charactersAccuracyMap[charactersAccuracyMap.length - 1].length + 1 + wordAccuracyMap[i].length <= this.CHARS_PER_LINE_LIMIT) {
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

    return charactersAccuracyMap;
  }

  private convertPhraseToDisplayCharacters(phrase: string, clear: boolean): string[][] {
    const result: string[][] = [[]];
    const words: string[] = phrase.split(' ');
    for (let i = 0; i < words[0].length; i++) {
      result[0].push(clear ? '' : words[0][i]);
    }

    let line = 0;
    for (const word of words.slice(1)) {
      if (result[line].length + 1 + word.length <= this.CHARS_PER_LINE_LIMIT) {
        result[line].push(' ');
        for (let i = 0; i < word.length; i++) {
          result[line].push(clear ? '' : word[i]);
        }
      } else {
        line++;
        result.push([]);
        for (let i = 0; i < word.length; i++) {
          result[line].push(clear ? '' : word[i]);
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
    if (this.loadingAttemptsState.status === 'LOADING' || this.submissionState.status === 'LOADING' || this.solved) return;

    if (e.key === 'Backspace' || e.key === 'ArrowLeft') {
      this.moveCursorBack(e.key === 'Backspace' ? true : false);
      return;
    }

    if (e.key === ' ' || e.key === 'ArrowRight') {
      this.moveCursorForward();
      return;
    }

    if (e.key === 'Delete') {
      this.attemptCharacters[this.cursor[0]][this.cursor[1]][this.cursor[2]] = '';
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
      this.cursor[1] = +(e.target as HTMLDivElement).id[1];
      this.cursor[2] = +(e.target as HTMLDivElement).id[2];
    }
  }
}
