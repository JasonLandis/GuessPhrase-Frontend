import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { TPhraseSchema } from '@jlandis1/guessphrase-shared';
import { catchError, forkJoin, map, Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PhraseService {
  private http = inject(HttpClient);

  public getPhraseAttempts(phraseId: number): Observable<TPhraseSchema[]> {
    return this.http.get<TPhraseSchema[]>(`${environment.apiUrl}/api/phrase/attempts/${phraseId}`);
  }

  public submitAttempt(attempt: TPhraseSchema): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/api/phrase/attempt`, attempt);
  }

  public validateWords(words: string[]): Observable<string[]> {
    const headers = new HttpHeaders({
      'x-rapidapi-key': 'e393a45402msh0cea0e7c5e7d17ep1f750ejsnc0d8e3e09201',
      'x-rapidapi-host': 'wordsapiv1.p.rapidapi.com',
    });

    const requests: Observable<unknown>[] = words.map((word) => {
      return this.http.get<unknown>(`https://wordsapiv1.p.rapidapi.com/words/${word}/definitions`, { headers }).pipe(
        map(() => null),
        catchError(() => of(word))
      );
    })

    return forkJoin(requests).pipe(
      map(results => results.filter((w): w is string => !!w))
    );
  }
}
