import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { TUsernameSchema } from '@jlandis1/guessphrase-shared';

@Injectable({
  providedIn: 'root',
})
export class FriendsService {
  private http = inject(HttpClient);

  public sendFriendRequest(form: TUsernameSchema): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/api/user/friend/${form.username}`, {});
  }

  public declineFriendRequest(form: TUsernameSchema): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/api/user/decline-friend-request/${form.username}`, {});
  }

  public removeFriend(username: string): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/api/user/unfriend/${username}`, {});
  }

  public getIncomingRequests(): Observable<string[]> {
    return this.http.get<string[]>(`${environment.apiUrl}/api/user/incoming-friend-requests`);
  }
}
