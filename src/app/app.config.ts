import { ApplicationConfig, provideAppInitializer, provideZoneChangeDetection, inject } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withRouterConfig } from '@angular/router';
import { AuthService } from './components/auth/auth.service';
import { authInterceptor } from './utils/authinterceptor';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter(routes, withRouterConfig({ onSameUrlNavigation: 'reload' })),
    provideAppInitializer(() => {
      const authService = inject(AuthService);

      const token = localStorage.getItem('accessToken');
      if (token) {
        authService.setUser(token);
      }
    }),
  ],
};
