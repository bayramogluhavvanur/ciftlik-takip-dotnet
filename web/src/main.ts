import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app.config';
import { AppComponent } from './app.component';
import * as Sentry from '@sentry/angular';

Sentry.init({
    dsn: '', // Sentry Angular projesinden alınan DSN yazılacak.
    tracesSampleRate: 1.0
});

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
