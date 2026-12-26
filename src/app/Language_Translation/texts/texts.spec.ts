import { TEXTS_BY_LANGUAGE } from '../language.config';

function listTexts(oValue: unknown, tPath = ''): [string, unknown][] {
  if (typeof oValue !== 'object' || oValue === null) return [[tPath, oValue]];
  return Object.entries(oValue).flatMap(([tKey, oChild]) => listTexts(oChild, `${tPath}.${tKey}`));
}

describe('translated texts', () => {
  it('has the same texts in every language, none of them empty', () => {
    const aSpanishPaths = listTexts(TEXTS_BY_LANGUAGE.es).map(([tPath]) => tPath);
    for (const oTexts of Object.values(TEXTS_BY_LANGUAGE)) {
      expect(listTexts(oTexts).map(([tPath]) => tPath)).toEqual(aSpanishPaths);
      expect(listTexts(oTexts).filter(([, oText]) => oText === '')).toEqual([]);
    }
  });

  it('avoids characters that Squada One does not have', () => {
    for (const oTexts of [TEXTS_BY_LANGUAGE.es, TEXTS_BY_LANGUAGE.en]) {
      const aUnsupported = listTexts(oTexts).filter(([, oText]) => /[…–−“”’]/.test(String(oText)));
      expect(aUnsupported).toEqual([]);
    }
  });
});
