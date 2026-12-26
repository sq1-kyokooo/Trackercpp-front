import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import type { FontId } from '../App_Font/font-options.config';
import type { RegionCluster } from '../Api_Connection/region-clusters.config';
import { BrowserStorageService } from '../Browser_Storage/browser-storage.service';
import { STORAGE_KEYS } from '../Browser_Storage/storage-keys.config';
import { LanguageCode, detectBrowserLanguage } from '../Language_Translation/language.config';
import { MANUAL_UPDATE } from '../Match_Managment/update/update-interval.config';

export type ColorTheme = 'system' | 'light' | 'dark';

export interface AppSettings {
  language: LanguageCode;
  colorTheme: ColorTheme;
  font: FontId;
  regionCluster: RegionCluster; // Where new players are searched
  backgroundColor: string | null; // "#1b3a5c". Color and image replace each other
  backgroundImageName: string | null; // "Ahri_1", or null for a plain background
  panelFrameSize: number; // Pixels of the largest corner of the uploaded frame
  recentMatchCount: number;
  baselineMatchCount: number;
  updateIntervalSeconds: number; // Between automatic updates. 0 is by hand
}

export const DEFAULT_SETTINGS: AppSettings = {
  language: detectBrowserLanguage(),
  colorTheme: 'system',
  font: 'classic',
  regionCluster: 'americas',
  backgroundColor: null,
  backgroundImageName: null,
  panelFrameSize: 48,
  recentMatchCount: 10,
  baselineMatchCount: 30,
  updateIntervalSeconds: MANUAL_UPDATE,
};

// It used to be possible to choose 3, too few to tell a change from luck.
const SMALLEST_RECENT_COUNT = 5;

@Injectable({ providedIn: 'root' })
export class AppSettingsService {
  private readonly svStorage = inject(BrowserStorageService);
  private readonly oDocument = inject(DOCUMENT);

  private readonly sgCurrentSettings = signal<AppSettings>({
    ...DEFAULT_SETTINGS,
    ...this.svStorage.readStoredValue<Partial<AppSettings>>(STORAGE_KEYS.settings, {}),
  });
  readonly sgSettings = this.sgCurrentSettings.asReadonly();

  constructor() {
    if (this.sgCurrentSettings().recentMatchCount < SMALLEST_RECENT_COUNT) {
      this.changeSettings({ recentMatchCount: SMALLEST_RECENT_COUNT });
    }
    effect(() => {
      this.oDocument.documentElement.dataset['theme'] = this.sgCurrentSettings().colorTheme;
    });
  }

  changeSettings(oChanges: Partial<AppSettings>): void {
    this.sgCurrentSettings.update((oSettings) => ({ ...oSettings, ...oChanges }));
    this.svStorage.saveValue(STORAGE_KEYS.settings, this.sgCurrentSettings());
  }
}
