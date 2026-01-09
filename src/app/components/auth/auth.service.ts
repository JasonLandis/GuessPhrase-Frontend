import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { TRegisterSchema, TLoginSchema, TEmailSchema, TResetPasswordSchema, TTokenSchema } from '@jlandis1/guessphrase-shared';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);

  private userSubject = new BehaviorSubject<string | null>(null);
  public user$ = this.userSubject.asObservable();

  public isAuthenticated(): boolean {
    return this.userSubject.value !== null;
  }

  public login(form: TLoginSchema): Observable<string> {
    return this.http.post<string>(`${environment.apiUrl}/auth/login`, form);
  }

  public register(form: TRegisterSchema): Observable<string> {
    return this.http.post<string>(`${environment.apiUrl}/auth/register`, form);
  }

  public logout(): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/auth/logout`, {});
  }

  public refresh(): Observable<string | null> {
    return this.http.post<string | null>(`${environment.apiUrl}/auth/refresh`, {}, { withCredentials: true });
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

  public sendEmailVerification(): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/auth/send-email-verification`, {});
  }

  public verifyEmail(body: TTokenSchema): Observable<string> {
    return this.http.post<string>(`${environment.apiUrl}/auth/verify-email`, body);
  }

  public sendResetPassword(form: TEmailSchema): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/auth/send-reset-password`, form);
  }

  public resetPassword(form: TResetPasswordSchema): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/auth/reset-password`, form);
  }

  public deleteAccount(): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/auth/delete-account`);
  }
}
