import type { LanguageCode } from '../Language_Translation/language.config';
import { ChampionBackground } from './champion-background.model';

// Every typed word must appear in the skin's name or in its champion's ID, in any order.
export function searchBackgrounds(
  aBackgrounds: ChampionBackground[],
  tTypedText: string,
  tLanguage: LanguageCode,
): ChampionBackground[] {
  const aWords = simplifyText(tTypedText).split(/\s+/).filter(Boolean);
  if (aWords.length === 0) return [];
  return aBackgrounds.filter((oBackground) => {
    const tSearchable = simplifyText(`${oBackground.names[tLanguage]} ${oBackground.championId}`);
    return aWords.every((tWord) => tSearchable.includes(tWord));
  });
}

// "Ahri Dinástica" -> "ahri dinastica", so accents are optional when typing.
function simplifyText(tText: string): string {
  return tText.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}
