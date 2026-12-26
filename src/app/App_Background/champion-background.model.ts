import { SPLASH_ART_BASE_URL } from '../Champion_Gallery/champion-images.config';
import type { LanguageCode } from '../Language_Translation/language.config';

export interface ChampionBackground {
  championId: string;
  imageName: string; // "Ahri_1": champion and skin number
  hasThumbnail: boolean;
  names: Record<LanguageCode, string>;
}

export function buildBackgroundUrl(tImageName: string): string {
  return `${SPLASH_ART_BASE_URL}/splash/${tImageName}.jpg`;
}

export function buildThumbnailUrl(oBackground: ChampionBackground): string {
  return oBackground.hasThumbnail
    ? `${SPLASH_ART_BASE_URL}/tiles/${oBackground.imageName}.jpg`
    : buildBackgroundUrl(oBackground.imageName);
}
