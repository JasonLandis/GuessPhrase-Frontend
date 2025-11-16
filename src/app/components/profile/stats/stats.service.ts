import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { TUserStatsCollectionSchema } from '@jlandis1/guessphrase-shared';

@Injectable({
  providedIn: 'root',
})
export class StatsService {
  private http = inject(HttpClient);

  public getStats(): Observable<TUserStatsCollectionSchema> {
    return this.http.get<TUserStatsCollectionSchema>(`${environment.apiUrl}/api/user/stats`);
  }
}
