import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TCreatePhraseSchema, TUpdatePhraseSchema, TUserPhraseManagementCollectionSchema } from '@jlandis1/guessphrase-shared';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PhraseManagementService {
  private http = inject(HttpClient);

  public getPhraseManagementData(): Observable<TUserPhraseManagementCollectionSchema> {
    return this.http.get<TUserPhraseManagementCollectionSchema>(`${environment.apiUrl}/api/user/phrase-management-data`);
  }

  public createPhrase(form: TCreatePhraseSchema): Observable<number> {
    return this.http.post<number>(`${environment.apiUrl}/api/phrase/create`, form);
  }

  public updatePhrase(form: TUpdatePhraseSchema): Observable<void> {
    return this.http.put<void>(`${environment.apiUrl}/api/phrase/update`, form);
  }

  public deletePhrase(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/api/phrase/delete/${id}`);
  }
}
