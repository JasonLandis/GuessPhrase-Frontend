import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TSubmitPhraseAttemptSchema, TWordsSchema } from '@jlandis1/guessphrase-shared';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PhraseService {
  private http = inject(HttpClient);

  public getPhraseAttempts(phraseId: number): Observable<string[]> {
    return this.http.get<string[]>(`${environment.apiUrl}/api/phrase/attempts/${phraseId}`);
  }

  public submitAttempt(attempt: TSubmitPhraseAttemptSchema): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/api/phrase/attempt`, attempt);
  }

  public submitUnauthenticatedAttempt(attempt: TSubmitPhraseAttemptSchema): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/api/phrase/unauthenticated-attempt`, attempt);
  }

  public validateWords(words: TWordsSchema): Observable<string[]> {
    return this.http.post<string[]>(`${environment.apiUrl}/api/phrase/validate-words`, words);
  }
}
