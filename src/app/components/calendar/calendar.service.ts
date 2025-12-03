import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CalendarService {
  private http = inject(HttpClient);

  private solvedDateSubject = new BehaviorSubject<string>('');
  public solvedDate$ = this.solvedDateSubject.asObservable();

  public getGlobalDateData(): Observable<Record<string, boolean>> {
    return this.http.get<Record<string, boolean>>(`${environment.apiUrl}/api/phrase/date-data`);
  }

  public getUserDateData(friend: string): Observable<Record<string, boolean>> {
    return this.http.get<Record<string, boolean>>(`${environment.apiUrl}/api/phrase/date-data/${friend}`);
  }

  public getFriends(): Observable<string[]> {
    return this.http.get<string[]>(`${environment.apiUrl}/api/user/friends`);
  }

  public setDateAsSolved(date: string): void {
    this.solvedDateSubject.next(date);
  }
}
