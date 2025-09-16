import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { catchError, forkJoin, of } from 'rxjs';
import { HomeService } from './home.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  public todaysPhrase = '';
  public todaysWords: string[] = [];
  public todaysDate = new Date();

  public attempts = 1;
  public attemptWords: string[] = [];
  public attemptError = false;

  public errorMessage = '';
  public invalidWords: string[] = [];
  public success = false;

  public cursor: [number, number, number] = [0, 0, 1];

  public greenLetters: string[] = [];
  public yellowLetters: string[] = [];
  public orangeLetters: string[] = [];
  public darkGreyLetters: string[] = [];

  public keyboard: string[][] = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
  ];

  private service = inject(HomeService);

  constructor() {
    // this.todaysPhrase = phrases[this.todaysDate.toLocaleDateString()];

    if (!this.todaysPhrase) {
      this.attempts = 0;
      this.errorMessage = 'No phrase was prepared for today :(';
      return;
    }

    this.todaysWords = this.todaysPhrase.split(' ').map(word => word.toUpperCase());
  }

  public movePrev(i: number, j: number): void {
    const current = document.getElementById(`input-${i}-${j}-${this.attempts}`) as HTMLInputElement;
    if (!current.value) {
      let prev = document.getElementById(`input-${i}-${j - 1}-${this.attempts}`) as HTMLInputElement;
      if (!prev && i !== 0) {
        prev = document.getElementById(`input-${i - 1}-${this.todaysWords[i - 1].length - 1}-${this.attempts}`) as HTMLInputElement;
      }
      if (prev) {
        prev.focus();
        this.cursor[0] = i;
      }
      this.cursor[1] = j;
    }
  }

  public moveNext(i: number, j: number): void {
    const current = document.getElementById(`input-${i}-${j}-${this.attempts}`) as HTMLInputElement;
    if (current.value && this.isAlphabetic(current.value)) {
      let next = document.getElementById(`input-${i}-${j + 1}-${this.attempts}`) as HTMLInputElement;
      if (!next) {
        next = document.getElementById(`input-${i + 1}-0-${this.attempts}`) as HTMLInputElement;
      }
      if (next) {
        next.focus();
        this.cursor[0] = i;
      }
      this.cursor[1] = j + 1;
    } else {
      current.value = '';
    }
  }

  public keyboardClick(key: string): void {
    if (key === '⌫') {
      if (!(this.cursor[0] === 0 && this.cursor[1] === 0)) {
        let prev = document.getElementById(`input-${this.cursor[0]}-${this.cursor[1] - 1}-${this.attempts}`) as HTMLInputElement;
        if (!prev) {
          prev = document.getElementById(
            `input-${this.cursor[0] - 1}-${this.todaysWords[this.cursor[0] - 1].length - 1}-${this.attempts}`
          ) as HTMLInputElement;
          this.cursor[0] -= 1;
          this.cursor[1] = this.todaysWords[this.cursor[0]].length - 1;
        } else {
          this.cursor[1] -= 1;
        }

        prev.value = '';
      }

      return;
    }

    const current = document.getElementById(`input-${this.cursor[0]}-${this.cursor[1]}-${this.attempts}`) as HTMLInputElement;
    if (current) {
      current.value = key;

      if (this.cursor[1] == this.todaysWords[this.cursor[0]].length - 1) {
        this.cursor[0] += 1;
        this.cursor[1] = 0;
      } else {
        this.cursor[1] += 1;
      }
    }
  }

  public validateAndCollectInput(): void {
    this.errorMessage = '';
    this.invalidWords = [];
    const words: string[] = [];
    let letters = '';
    for (let i = 0; i < this.todaysWords.length; i++) {
      for (let j = 0; j < this.todaysWords[i].length; j++) {
        if ((document.getElementById(`input-${i}-${j}-${this.attempts}`) as HTMLInputElement)?.value) {
          letters += (document.getElementById(`input-${i}-${j}-${this.attempts}`) as HTMLInputElement)?.value;
        } else {
          words.push(letters.toUpperCase());
          letters = '';
        }
      }
      words.push(letters.toUpperCase());
      letters = '';
    }

    if (this.todaysWords.length !== words.length) {
      this.errorMessage = 'Some characters are missing...';
      return;
    }

    const incorrectWords: string[] = [];

    words.forEach(word => {
      if (!this.todaysWords.includes(word)) {
        incorrectWords.push(word);
      }
    });

    if (incorrectWords.length === 0) {
      this.attemptWords = words;
      this.compareAndCalculate();
      return;
    }

    forkJoin(
      incorrectWords.map(word =>
        this.service.isWordValid(word).pipe(
          catchError(() => {
            this.invalidWords.push(word);
            return of(null);
          })
        )
      )
    ).subscribe(() => {
      if (this.invalidWords.length === 0) {
        this.attemptWords = words;
        this.compareAndCalculate();
      }
    });
  }

  private compareAndCalculate(): void {
    this.attemptError = false;
    for (let i = 0; i < this.todaysWords.length; i++) {
      for (let j = 0; j < this.todaysWords[i].length; j++) {
        if (this.todaysWords[i][j] === this.attemptWords[i][j]) {
          const current = document.getElementById(`input-${i}-${j}-${this.attempts}`) as HTMLInputElement;
          current.classList.add('green');
          this.greenLetters.push(current.value.toUpperCase());
        } else if (this.todaysWords[i].split('').includes(this.attemptWords[i][j])) {
          const current = document.getElementById(`input-${i}-${j}-${this.attempts}`) as HTMLInputElement;
          current.classList.add('yellow');
          this.yellowLetters.push(current.value.toUpperCase());
          this.attemptError = true;
        } else if (this.orangeCheck(i, j)) {
          const current = document.getElementById(`input-${i}-${j}-${this.attempts}`) as HTMLInputElement;
          current.classList.add('orange');
          this.orangeLetters.push(current.value.toUpperCase());
          this.attemptError = true;
        } else {
          const current = document.getElementById(`input-${i}-${j}-${this.attempts}`) as HTMLInputElement;
          this.darkGreyLetters.push(current.value.toUpperCase());
          this.attemptError = true;
        }

        this.greenLetters.forEach(letter => {
          this.yellowLetters = this.yellowLetters.filter(x => x !== letter);
          this.orangeLetters = this.orangeLetters.filter(x => x !== letter);
        });

        this.yellowLetters.forEach(letter => {
          this.orangeLetters = this.orangeLetters.filter(x => x !== letter);
        });
      }
    }

    if (this.attemptError) {
      this.attempts += 1;
      this.cursor = [0, 0, this.attempts];
      setTimeout(() => {
        const nextAttemptStart = document.getElementById(`input-0-0-${this.attempts}`) as HTMLInputElement;
        nextAttemptStart.focus();
      }, 100);
    } else {
      this.success = true;
    }
  }

  private orangeCheck(i: number, j: number): boolean {
    for (let k = 0; k < this.todaysWords.length; k++) {
      if (this.todaysWords[k].split('').includes(this.attemptWords[i][j]) && k !== i) {
        return true;
      }
    }

    return false;
  }

  private isAlphabetic(value: string): boolean {
    return /^[A-Za-z]+$/.test(value);
  }
}
