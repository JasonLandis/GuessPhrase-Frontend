import { HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../components/auth/auth.service';

export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  if (req.url.includes('/auth/refresh')) return next(req);

  const token = localStorage.getItem('accessToken');

  if (!token) return next(req);

  const authService = inject(AuthService);

  const payload = JSON.parse(atob(token.split('.')[1]));
  const now = Math.floor(Date.now() / 1000);

  if (payload.exp && payload.exp < now) {
    authService.refresh(token).subscribe({
      next: newToken => {
        localStorage.setItem('accessToken', newToken);
        authService.setUser(newToken);
        const newReq = req.clone({
          headers: req.headers.set('Authorization', `Bearer ${newToken}`),
        });

        return next(newReq);
      },
      error: () => {
        return next(req);
      },
    });
  }

  const newReq = req.clone({
    headers: req.headers.append('Authorization', `Bearer ${token ?? ''}`),
  });

  return next(newReq);
}
