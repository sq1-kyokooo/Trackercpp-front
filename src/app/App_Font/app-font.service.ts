import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import { AppSettingsService } from '../App_Settings/app-settings.service';
import type { FontId } from './font-options.config';

// Applies the chosen font. Its style sheet is loaded the first time it is needed, because each one
// lists more than a hundred files of Japanese characters.
@Injectable({ providedIn: 'root' })
export class AppFontService {
  private readonly oDocument = inject(DOCUMENT);
  private readonly svSettings = inject(AppSettingsService);
  private readonly mRequestedFonts = new Set<FontId>(['classic']);
  private readonly sgFailedFonts = signal<readonly FontId[]>([]);
  readonly sgFontsNotLoaded = this.sgFailedFonts.asReadonly();

  constructor() {
    effect(() => {
      const tFont = this.svSettings.sgSettings().font;
      this.loadFont(tFont);
      this.oDocument.documentElement.dataset['font'] = tFont;
    });
  }

  loadFont(tFont: FontId): void {
    if (this.mRequestedFonts.has(tFont)) return;
    this.mRequestedFonts.add(tFont);
    const elStyles = this.oDocument.createElement('link');
    elStyles.rel = 'stylesheet';
    elStyles.href = `font-${tFont}.css`;
    // Without its style sheet, the app keeps the classic font.
    elStyles.onerror = () => this.sgFailedFonts.update((aFonts) => [...aFonts, tFont]);
    this.oDocument.head.append(elStyles);
  }
}
