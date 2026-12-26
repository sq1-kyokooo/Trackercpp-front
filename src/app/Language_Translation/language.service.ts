import { DOCUMENT, Injectable, computed, effect, inject } from '@angular/core';
import { AppSettingsService } from '../App_Settings/app-settings.service';
import { LanguageCode, TEXTS_BY_LANGUAGE } from './language.config';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly svSettings = inject(AppSettingsService);
  private readonly oDocument = inject(DOCUMENT);

  readonly cpLanguage = computed(() => this.svSettings.sgSettings().language);
  readonly cpTexts = computed(() => TEXTS_BY_LANGUAGE[this.cpLanguage()]);

  constructor() {
    // styles.css chooses the font from this attribute.
    effect(() => {
      this.oDocument.documentElement.lang = this.cpLanguage();
    });
  }

  changeLanguage(tLanguage: LanguageCode): void {
    this.svSettings.changeSettings({ language: tLanguage });
  }
}
