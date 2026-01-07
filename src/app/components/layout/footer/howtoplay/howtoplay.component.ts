import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FONT_SIZE_RULES } from '../../../../utils/fontsizerules';

@Component({
  selector: 'app-howtoplay',
  imports: [CommonModule],
  templateUrl: './howtoplay.component.html',
  styleUrl: './howtoplay.component.scss',
})
export class HowToPlayComponent implements OnInit {
  public phrase = 'how to play';
  public attempt = 'the on wear';

  public attemptCharacters: string[][][] = [];
  public attemptAccuracyMaps: string[][][] = [];

  public letterColorMaps: Record<string, string>[] = [{}];
  public selectedColorMap = 1;

  public keyboard: string[][] = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '←'],
  ];

  public longestWord = 0;

  public ngOnInit(): void {
    this.longestWord = Math.max(...this.phrase.split(' ').map(w => w.length));
    for (let i = 0; i < this.phrase.split(' ').length; i++) {
      this.letterColorMaps.push({});
    }
    this.attemptCharacters.push(this.convertPhraseToDisplayCharacters(this.attempt, false));
    this.attemptAccuracyMaps.push(this.checkPhraseAccuracy(this.attempt, this.phrase));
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

  private convertPhraseToDisplayCharacters(phrase: string, clear: boolean): string[][] {
    const result: string[][] = [];
    const words: string[] = phrase.split(' ');
    for (let i = 0; i < words.length; i++) {
      const chars: string[] = [];
      for (let j = 0; j < words[i].length; j++) {
        if (this.attemptAccuracyMaps.length > 0 && this.attemptAccuracyMaps[this.attemptAccuracyMaps.length - 1][i][j] === 'green') {
          chars.push(words[i][j]);
          continue;
        }

        chars.push(clear ? '' : words[i][j]);
      }
      result.push(chars);
    }

    return result;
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
