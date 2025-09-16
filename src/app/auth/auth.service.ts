import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TRegisterSchema, TLoginSchema } from '@jlandis1/guessphrase-shared';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);

  public login(form: TLoginSchema): Observable<string> {
    return this.http.post<string>(`${environment.apiUrl}/auth/login`, form, {
      withCredentials: true
    });
  }

  public register(form: TRegisterSchema): Observable<string> {
    return this.http.post<string>(`${environment.apiUrl}/auth/register`, form, {
      withCredentials: true
    });
  }
}
