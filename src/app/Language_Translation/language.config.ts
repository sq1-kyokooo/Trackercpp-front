import type { AppTexts } from './texts/app-texts.model';
import { ENGLISH_TEXTS } from './texts/english-texts';
import { JAPANESE_TEXTS } from './texts/japanese-texts';
import { SPANISH_TEXTS } from './texts/spanish-texts';

export type LanguageCode = 'es' | 'en' | 'ja';

export const TEXTS_BY_LANGUAGE: Record<LanguageCode, AppTexts> = {
  es: SPANISH_TEXTS,
  en: ENGLISH_TEXTS,
  ja: JAPANESE_TEXTS,
};

// Each language is written in itself, so it can be found by someone who only reads that one.
export const LANGUAGE_OPTIONS: { code: LanguageCode; name: string }[] = [
  { code: 'es', name: 'Español' },
  { code: 'en', name: 'English' },
  { code: 'ja', name: '日本語' },
];

// The browser's first language that the app speaks. Used until the player chooses one.
export function detectBrowserLanguage(): LanguageCode {
  for (const tBrowserLanguage of navigator.languages ?? []) {
    const tCode = tBrowserLanguage.slice(0, 2).toLowerCase();
    if (tCode in TEXTS_BY_LANGUAGE) return tCode as LanguageCode;
  }
  return 'en';
}
