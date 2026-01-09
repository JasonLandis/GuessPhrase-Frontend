import { HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../components/auth/auth.service';
import { switchMap, Subject, take } from 'rxjs';

let refreshing = false;
const refresh$ = new Subject<string>();

export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  req = req.clone({ withCredentials: true });

  const excluded = ['/auth/refresh', '/auth/login', '/auth/register'];
  if (excluded.some(url => req.url.includes(url))) return next(req);

  const token = localStorage.getItem('accessToken');
  if (!token) return next(req);

  const exp = JSON.parse(atob(token.split('.')[1])).exp;
  const now = Date.now() / 1000;

  if (exp > now) {
    return next(
      req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`),
      })
    );
  }

  const authService = inject(AuthService);

  if (!refreshing) {
    refreshing = true;
    authService.refresh().subscribe({
      next: token => {
        refreshing = false;
        if (token) {
          authService.setUser(token);
          refresh$.next(token);
          refresh$.complete();
        } else {
          authService.removeUser();
          refresh$.complete();
        }
      },
      error: () => {
        refreshing = false;
        authService.removeUser();
        refresh$.error(new Error());
      },
    });
  }

  return refresh$.pipe(
    take(1),
    switchMap(token =>
      next(
        req.clone({
          headers: req.headers.set('Authorization', `Bearer ${token}`),
        })
      )
    )
  );
}
