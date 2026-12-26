import type { SPANISH_TEXTS } from './spanish-texts';

export type AppTexts = typeof SPANISH_TEXTS;
export type PageTitleKey = keyof AppTexts['pageTitles'];

// A message kept in memory without a language: it is written when shown, so it changes
// too when the player switches language.
export type TranslatableText = (oTexts: AppTexts) => string;
