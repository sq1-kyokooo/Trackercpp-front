// Each option pairs a font for Spanish and English with one for Japanese of a similar character.
// All but 'classic', which is always loaded, have a file in App_Font/styles and an entry in
// angular.json. A new font must have every character of the app and a single weight.
export const FONT_IDS = ['classic', 'fantasy', 'tech', 'rounded', 'pixel', 'manga'] as const;

export type FontId = (typeof FONT_IDS)[number];
