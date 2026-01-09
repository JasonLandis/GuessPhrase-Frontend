import { ApplicationConfig, provideAppInitializer, provideZoneChangeDetection, inject, ErrorHandler } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, Router, withInMemoryScrolling } from '@angular/router';
import * as Sentry from '@sentry/angular';
import { AuthService } from './components/auth/auth.service';
import { authInterceptor } from './utils/authinterceptor';
import { routes } from './app.routes';
import { firstValueFrom } from 'rxjs';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled',
      })
    ),
    {
      provide: ErrorHandler,
      useValue: Sentry.createErrorHandler(),
    },
    {
      provide: Sentry.TraceService,
      deps: [Router],
    },
    provideAppInitializer(() => {
      // Runs on initial page load and every full page refresh
      const authService = inject(AuthService);

      return firstValueFrom(authService.refresh())
        .then(token => {
          if (token) {
            localStorage.setItem('accessToken', token);
            authService.setUser(token);
          }
        })
        .catch(() => {
          authService.removeUser();
        });
    }),
  ],
};
