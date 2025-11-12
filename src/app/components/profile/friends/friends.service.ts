import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FriendsService {
  private http = inject(HttpClient);

  public getFriends(): Observable<string[]> {
    return this.http.get<string[]>(`${environment.apiUrl}/api/user/friends`);
  }
}
