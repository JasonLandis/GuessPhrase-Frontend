import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TGlobalPhraseSchema, TUserPhraseSchema } from '@jlandis1/guessphrase-shared';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class HomeService {
  private http = inject(HttpClient);

  public getGlobalPhrase(date: string): Observable<TGlobalPhraseSchema> {
    return this.http.get<TGlobalPhraseSchema>(`${environment.apiUrl}/api/phrase/global/${date}`);
  }

  public getUserPhrase(date: string, username: string): Observable<TUserPhraseSchema> {
    return this.http.get<TUserPhraseSchema>(`${environment.apiUrl}/api/phrase/user/${date}/${username}`);
  }
}
