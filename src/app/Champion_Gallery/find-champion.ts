import type { LanguageCode } from '../Language_Translation/language.config';
import aChampionCatalog from './champion-catalog.json';
import { PORTRAIT_FOLDER_URL, SPLASH_ART_BASE_URL } from './champion-images.config';

export interface Champion {
  id: string; // "MonkeyKing": used in image names
  names: Record<LanguageCode, string>; // { es: "Wukong", en: "Wukong", ja: "ウーコン" }
}

// Accepts the ID or the visible name, in any letter case: "zed", "FiddleSticks", "Wukong".
const CHAMPION_BY_SIMPLE_NAME = new Map<string, Champion>(
  aChampionCatalog.flatMap((oChampion): [string, Champion][] => [
    ...Object.values(oChampion.names).map((tName): [string, Champion] => [
      simplifyName(tName),
      oChampion,
    ]),
    [simplifyName(oChampion.id), oChampion],
  ]),
);

export function findChampion(tReceivedName: string | null): Champion | null {
  if (tReceivedName === null) return null;
  return CHAMPION_BY_SIMPLE_NAME.get(simplifyName(tReceivedName)) ?? null;
}

export function buildPortraitUrl(oChampion: Champion): string {
  return `${PORTRAIT_FOLDER_URL}/${oChampion.id}.png`;
}

// In order of preference: a few champions have no centered art.
export function listSplashArtUrls(oChampion: Champion): string[] {
  return ['centered', 'splash'].map(
    (tFolder) => `${SPLASH_ART_BASE_URL}/${tFolder}/${oChampion.id}_0.jpg`,
  );
}

export function listChampions(): Champion[] {
  return aChampionCatalog;
}

export function pickRandomChampions(nCount: number): Champion[] {
  return [...aChampionCatalog]
    .map((oChampion) => ({ oChampion, nOrder: Math.random() }))
    .sort((oFirst, oSecond) => oFirst.nOrder - oSecond.nOrder)
    .slice(0, nCount)
    .map(({ oChampion }) => oChampion);
}

function simplifyName(tName: string): string {
  return tName.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}
