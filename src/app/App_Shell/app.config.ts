import { provideHttpClient } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  TitleStrategy,
  provideRouter,
  withComponentInputBinding,
  withViewTransitions,
} from '@angular/router';
import { TranslatedPageTitleStrategy } from '../Language_Translation/translated-page-title.strategy';
import { LocalDataService } from '../Local_Data/local-data.service';
import { APP_ROUTES } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      APP_ROUTES,
      withComponentInputBinding(),
      withViewTransitions({ skipInitialTransition: true }),
    ),
    provideHttpClient(),
    provideAppInitializer(() => inject(LocalDataService).loadBeforeShowingApp()),
    { provide: TitleStrategy, useExisting: TranslatedPageTitleStrategy },
  ],
};
