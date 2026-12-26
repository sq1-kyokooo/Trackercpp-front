import type { LanguageCode } from '../Language_Translation/language.config';

export interface SolidColor {
  value: string; // "#1b3a5c", the format that color inputs use
  names: Record<LanguageCode, string>;
}

// Colors offered in Settings. Any other one can be chosen with the free color input.
export const SOLID_COLORS: SolidColor[] = [
  { value: '#0b0d10', names: { es: 'Negro', en: 'Black', ja: '黒' } },
  { value: '#4a5560', names: { es: 'Gris', en: 'Gray', ja: '灰色' } },
  { value: '#f4f1ea', names: { es: 'Crema', en: 'Cream', ja: 'クリーム色' } },
  { value: '#c8aa6e', names: { es: 'Dorado', en: 'Gold', ja: '金色' } },
  { value: '#c4622d', names: { es: 'Naranja', en: 'Orange', ja: 'オレンジ' } },
  { value: '#8f1f2b', names: { es: 'Rojo', en: 'Red', ja: '赤' } },
  { value: '#d67a9c', names: { es: 'Rosa', en: 'Pink', ja: 'ピンク' } },
  { value: '#4b2a6b', names: { es: 'Morado', en: 'Purple', ja: '紫' } },
  { value: '#1b3a5c', names: { es: 'Azul', en: 'Blue', ja: '青' } },
  { value: '#6fa8c9', names: { es: 'Celeste', en: 'Light blue', ja: '水色' } },
  { value: '#0f5a5a', names: { es: 'Turquesa', en: 'Teal', ja: '青緑' } },
  { value: '#2f5d3a', names: { es: 'Verde', en: 'Green', ja: '緑' } },
];
