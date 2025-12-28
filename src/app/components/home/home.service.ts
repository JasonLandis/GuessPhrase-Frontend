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

  public getUserPhrase(date: string, username: string): Observable<TPhraseSchema> {
    return this.http.get<TPhraseSchema>(`${environment.apiUrl}/api/phrase/user/${date}/${username}`);
  }

  public getGlobalDateData(): Observable<Record<string, boolean>> {
    return this.http.get<Record<string, boolean>>(`${environment.apiUrl}/api/phrase/date-data`);
  }

  public getUserDateData(friend: string): Observable<Record<string, boolean>> {
    return this.http.get<Record<string, boolean>>(`${environment.apiUrl}/api/phrase/date-data/${friend}`);
  }
}
