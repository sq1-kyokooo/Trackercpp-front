import { Component, computed, inject } from '@angular/core';
import { AppSettingsService } from '../../App_Settings/app-settings.service';
import { findChampion } from '../../Champion_Gallery/find-champion';
import { LanguageCode, TEXTS_BY_LANGUAGE } from '../../Language_Translation/language.config';
import { LanguageService } from '../../Language_Translation/language.service';
import { AppFontService } from '../app-font.service';
import { FONT_IDS } from '../font-options.config';

// Every option is written in its own font, in Japanese too, with a phrase the app really shows.
@Component({
  selector: 'app-font-picker',
  template: `
    @let oTexts = svLanguage.cpTexts();
    <h2 id="font-title">{{ oTexts.font.title }}</h2>
    <p class="text-soft">{{ oTexts.font.help }}</p>
    <div class="options" role="radiogroup" aria-labelledby="font-title">
      @for (tFont of aFontIds; track tFont) {
        <label>
          <span class="name">
            <input
              type="radio"
              name="font"
              [value]="tFont"
              [checked]="tFont === svSettings.sgSettings().font"
              (change)="svSettings.changeSettings({ font: tFont })"
            />
            {{ oTexts.font.names[tFont] }}
          </span>
          @for (oSample of cpSamples(); track oSample.language) {
            <span
              class="sample"
              aria-hidden="true"
              [attr.data-font]="tFont"
              [attr.lang]="oSample.language"
              >{{ oSample.text }}</span
            >
          }
        </label>
      }
    </div>
    @if (svFont.sgFontsNotLoaded().includes(svSettings.sgSettings().font)) {
      <p role="alert">{{ oTexts.errors.fontFailed }}</p>
    }
  `,
  styleUrl: './font-picker.component.css',
})
export class FontPickerComponent {
  protected readonly svFont = inject(AppFontService);
  protected readonly svLanguage = inject(LanguageService);
  protected readonly svSettings = inject(AppSettingsService);
  protected readonly aFontIds = FONT_IDS;

  protected readonly cpSamples = computed(() => {
    const tLanguage = this.svLanguage.cpLanguage();
    const tLatinLanguage = tLanguage === 'ja' ? 'en' : tLanguage;
    return [writeSample(tLatinLanguage), writeSample('ja')];
  });

  constructor() {
    FONT_IDS.forEach((tFont) => this.svFont.loadFont(tFont));
  }
}

function writeSample(tLanguage: LanguageCode): { language: LanguageCode; text: string } {
  const { win, describeResultWithChampion } = TEXTS_BY_LANGUAGE[tLanguage].common;
  const tChampion = findChampion('Orianna')!.names[tLanguage];
  return { language: tLanguage, text: describeResultWithChampion(win, tChampion) };
}
