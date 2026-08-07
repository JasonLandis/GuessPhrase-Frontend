import { Component, EventEmitter, HostListener, inject, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TPhraseSchema } from '@jlandis1/guessphrase-shared';
import { firstValueFrom } from 'rxjs';
import { PhraseService } from './phrase.service';
import { AuthService } from '../auth/auth.service';
import { TState } from '../../models/state';
import { returnErrorState } from '../../utils/returnerrorstate';
import { FONT_SIZE_RULES } from '../../utils/fontsizerules';

@Component({
  selector: 'app-phrase',
  imports: [CommonModule],
  templateUrl: './phrase.component.html',
  styleUrl: './phrase.component.scss',
})
export class PhraseComponent implements OnInit {
  private service = inject(PhraseService);
  private authService = inject(AuthService);

  @Input({ required: true }) public phraseSchema!: TPhraseSchema;
  @Output() justSolved = new EventEmitter<boolean>();

  public attempts: string[] = []; // ['test one', 'test two']
  public attemptCharacters: string[][][] = []; // [[['t', 'e', 's', 't'], ['o', 'n', 'e']], [['t', 'e', 's', 't'], ['t', 'w', 'o']]]
  public attemptAccuracyMaps: string[][][] = []; // [[['green'], ['yellow']], [['orange'], ['green']]]
  public cursor: [number, number, number] = [0, 0, 0]; // attempt, word, character

  public letterColorMaps: Record<string, string>[] = [{}];
  public selectedColorMap = 1;

  public isAuthenticated = false;
  public hintRevealed = false;
  public solved = false;

  public stateLoadingAttempts: TState = { status: 'EMPTY' };
  public stateSubmission: TState = { status: 'EMPTY' };

  public keyboard: string[][] = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '←'],
  ];

  public longestWord = 0;

  public ngOnInit(): void {
    this.isAuthenticated = this.authService.isAuthenticated();
    this.longestWord = Math.max(...this.phraseSchema.phrase.split(' ').map(w => w.length));
    for (let i = 0; i < this.phraseSchema.phrase.split(' ').length; i++) {
      this.letterColorMaps.push({});
    }
    if (this.isAuthenticated) {
      this.stateLoadingAttempts.status = 'LOADING';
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
          this.stateLoadingAttempts.status = 'EMPTY';
        },
        error: err => {
          this.stateLoadingAttempts = returnErrorState(err);
        },
      });
    } else {
      this.attempts.push('');
      this.attemptCharacters.push(this.convertPhraseToDisplayCharacters(this.phraseSchema.phrase, true));
    }
  }

  public async submitAttempt(): Promise<void> {
    this.stateSubmission.status = 'LOADING';
    this.stateSubmission = await this.validateAttempt(this.attemptCharacters[this.cursor[0]], this.phraseSchema.phrase);
    if (this.stateSubmission.status === 'ERROR') {
      return;
    }

    this.attempts[this.cursor[0]] = this.convertDisplayCharactersToPhrase(this.attemptCharacters[this.cursor[0]]);

    if (this.isAuthenticated) {
      try {
        await firstValueFrom(this.service.submitAttempt({ phrase_id: this.phraseSchema.phrase_id, phrase: this.attempts[this.cursor[0]] }));

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        this.stateSubmission = returnErrorState(err);
      }
    } else {
      await firstValueFrom(this.service.submitUnauthenticatedAttempt({ phrase_id: this.phraseSchema.phrase_id, phrase: this.attempts[this.cursor[0]] }));
    }

    this.attemptAccuracyMaps.push(this.checkPhraseAccuracy(this.attempts[this.cursor[0]], this.phraseSchema.phrase));

    if (this.attempts[this.cursor[0]] === this.phraseSchema.phrase) {
      this.solved = true;
      this.selectedColorMap = 0;
      if (this.isAuthenticated) this.justSolved.emit(true);
      if (this.stateSubmission.status !== 'ERROR') this.stateSubmission.status = 'EMPTY';
      return;
    }

    this.attempts.push('');
    this.attemptCharacters.push(this.convertPhraseToDisplayCharacters(this.phraseSchema.phrase, true));

    this.cursor[0]++;
    this.cursor[1] = 0;
    this.cursor[2] = 0;
    this.selectedColorMap = 1;

    if (this.stateSubmission.status !== 'ERROR') this.stateSubmission.status = 'EMPTY';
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
    } else if (this.cursor[1] > 0) {
      this.cursor[1]--;
      this.cursor[2] = this.attemptCharacters[this.cursor[0]][this.cursor[1]].length - 1;
    }
    if (del) this.attemptCharacters[this.cursor[0]][this.cursor[1]][this.cursor[2]] = '';
    this.selectedColorMap = this.cursor[1] + 1;
  }

  public moveCursorForward(key?: string): void {
    if (key) this.attemptCharacters[this.cursor[0]][this.cursor[1]][this.cursor[2]] = key.toLowerCase();
    if (this.cursor[2] < this.attemptCharacters[this.cursor[0]][this.cursor[1]].length - 1) {
      this.cursor[2]++;
    } else if (this.cursor[1] < this.attemptCharacters[this.cursor[0]].length - 1) {
      this.cursor[1]++;
      this.cursor[2] = 0;
    }
    this.selectedColorMap = this.cursor[1] + 1;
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
      return { status: 'ERROR', messages: ['The phrase is missing some characters'] };
    }

    const attemptPhrase = this.convertDisplayCharactersToPhrase(characters).toLowerCase();
    if (attemptPhrase === phrase) {
      return { status: 'LOADING' };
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
      if (invalidWordErrors.length > 0) {
        return {
          status: 'ERROR',
          messages: invalidWordErrors,
        };
      }

      return { status: 'LOADING' };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      return returnErrorState(err);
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

    return wordAccuracyMap;
  }

  private convertPhraseToDisplayCharacters(phrase: string, clear: boolean): string[][] {
    const result: string[][] = [];
    const words: string[] = phrase.split(' ');
    for (let i = 0; i < words.length; i++) {
      const chars: string[] = [];
      for (let j = 0; j < words[i].length; j++) {
        if (this.attemptAccuracyMaps.length > 0 && this.attemptAccuracyMaps.some(x => x[i][j] === 'green')) {
          chars.push(words[i][j]);
          continue;
        }

        chars.push(clear ? '' : words[i][j]);
      }
      result.push(chars);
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
    if (this.stateLoadingAttempts.status === 'LOADING' || this.stateSubmission.status === 'LOADING' || this.solved) return;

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

      this.selectedColorMap = this.cursor[1] + 1;
    }
  }

  @HostListener('window:resize')
  getFontSize(): string {
    const rules = FONT_SIZE_RULES[this.longestWord];
    if (!rules) return '';

    const w = window.innerWidth;
    for (const [maxWidth, px] of rules) {
      if (w <= maxWidth) {
        return `calc(100% - ${px}px)`;
      }
    }
    return '';
  }
}
