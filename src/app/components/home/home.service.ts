import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TPhraseSchema } from '@jlandis1/guessphrase-shared';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class HomeService {
  private http = inject(HttpClient);

  public getGlobalPhrase(date: string): Observable<TPhraseSchema> {
    return this.http.get<TPhraseSchema>(`${environment.apiUrl}/api/phrase/global/${date}`);
  }

  public submitAttempt(attempt: TPhraseSchema): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/api/phrase/attempt`, attempt);
  }
}
