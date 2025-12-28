import { bootstrapApplication } from '@angular/platform-browser';
import * as Sentry from '@sentry/angular';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

Sentry.init({
  dsn: 'https://8105d4e5ccd459078cd31d3be70039b5@o4510500660510720.ingest.us.sentry.io/4510500665098240',
});

bootstrapApplication(AppComponent, appConfig).catch(err => console.error(err));
