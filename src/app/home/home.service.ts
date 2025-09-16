import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HomeService {
  private http = inject(HttpClient);

  public getTodaysPhrase(date: string): Observable<string> {
    return this.http.post<string>('/api/getTodaysPhrase', date);
  }

  public isWordValid(word: string): Observable<unknown> {
    const headers = new HttpHeaders({
      'x-rapidapi-key': 'e393a45402msh0cea0e7c5e7d17ep1f750ejsnc0d8e3e09201',
      'x-rapidapi-host': 'wordsapiv1.p.rapidapi.com',
    });

    return this.http.get<unknown>(`https://wordsapiv1.p.rapidapi.com/words/${word}/definitions`, { headers });
  }
}
