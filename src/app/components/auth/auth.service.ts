import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { TRegisterSchema, TLoginSchema } from '@jlandis1/guessphrase-shared';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);

  private userSubject = new BehaviorSubject<string | null>(null);
  public user$ = this.userSubject.asObservable();

  constructor() {
    const token = localStorage.getItem('accessToken');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Math.floor(Date.now() / 1000);

      if (payload.exp && payload.exp > now) {
        this.setUser(token);
      } else {
        this.removeUser();
      }
    }
  }

  public login(form: TLoginSchema): Observable<string> {
    return this.http.post<string>(`${environment.apiUrl}/auth/login`, form, {
      withCredentials: true,
    });
  }

  public register(form: TRegisterSchema): Observable<string> {
    return this.http.post<string>(`${environment.apiUrl}/auth/register`, form, {
      withCredentials: true,
    });
  }

  public logout(): Observable<void> {
    return this.http.post<void>(
      `${environment.apiUrl}/auth/logout`,
      {},
      {
        withCredentials: true,
      }
    );
  }

  public refresh(accessToken: string): Observable<string> {
    return this.http.post<string>(`${environment.apiUrl}/auth/refresh`, accessToken, {
      withCredentials: true,
    });
  }

  public setUser(token: string): void {
    localStorage.setItem('accessToken', token);
    const payload = JSON.parse(atob(token.split('.')[1]));
    this.userSubject.next(payload.username);
  }

  public removeUser(): void {
    localStorage.removeItem('accessToken');
    this.userSubject.next(null);
  }
}
