import mQuotes from '../../../../public/champion_quotes.json';
import { listChampions } from '../find-champion';
import type { ChampionQuote } from './champion-quotes.service';
import { pickRandomIndex } from './pick-random-index';

const mQuotesByChampion = mQuotes as Record<string, ChampionQuote[]>;

describe('champion quotes', () => {
  it('has quotes for every champion, in every language', () => {
    for (const { id } of listChampions()) {
      const aQuotes = mQuotesByChampion[id] ?? [];
      expect(aQuotes.length, id).toBeGreaterThan(0);
      expect(aQuotes.filter(({ es, en, ja }) => !es || !en || !ja)).toEqual([]);
    }
  });

  it('avoids characters that Squada One does not have, and leftover markup', () => {
    const aTexts = Object.values(mQuotesByChampion).flatMap((aQuotes) =>
      aQuotes.flatMap(({ es, en }) => [es, en]),
    );
    expect(aTexts.filter((tText) => /[…–—−“”‘’<>@]|&\w+;/.test(tText))).toEqual([]);
  });

  it('never repeats the previous quote, and can reach all the others', () => {
    const aIndexes = [0, 0.4, 0.99].map((nRandom) => pickRandomIndex(4, 1, () => nRandom));
    expect(aIndexes).toEqual([0, 2, 3]);
    expect(pickRandomIndex(1, 0, () => 0.99)).toBe(0);
    expect(pickRandomIndex(3, null, () => 0.99)).toBe(2);
  });
});
