import { HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../components/auth/auth.service';
import { switchMap, catchError } from 'rxjs';

export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  req = req.clone({ withCredentials: true });

  const excluded = ['/auth/refresh', '/auth/login', '/auth/register'];
  if (excluded.some(url => req.url.includes(url))) return next(req);

  const token = localStorage.getItem('accessToken');
  if (!token) return next(req);

  const authService = inject(AuthService);
  const payload = JSON.parse(atob(token.split('.')[1]));
  const now = Math.floor(Date.now() / 1000);

  if (payload.exp && payload.exp < now) {
    return authService.refresh(token).pipe(
      switchMap((newToken: string) => {
        authService.setUser(newToken);
        const newReq = req.clone({
          headers: req.headers.set('Authorization', `Bearer ${newToken}`),
        });
        return next(newReq);
      }),
      catchError(() => next(req))
    );
  }

  const newReq = req.clone({
    headers: req.headers.set('Authorization', `Bearer ${token}`),
  });
  
  return next(newReq);
}
