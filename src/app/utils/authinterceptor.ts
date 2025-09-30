import { HttpHandlerFn, HttpRequest } from "@angular/common/http";

export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  const accessToken = localStorage.getItem('accessToken');
  const newReq = req.clone({
    headers: req.headers.append('Authorization', `Bearer ${accessToken ? accessToken : ''}`),
  });

  return next(newReq);
}
