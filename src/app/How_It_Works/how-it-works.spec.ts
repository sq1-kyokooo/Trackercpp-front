import { SPANISH_TEXTS } from '../Language_Translation/texts/spanish-texts';
import { createSampleMatches } from '../Match_Managment/sample_data/create-sample-matches';
import { splitRecentAndBaseline } from '../Performance_Trends/calculation/calculate-trends';
import { groupDifferences } from './charts/group-differences';
import { suggestBetterData } from './suggest-better-data';

const { advice } = SPANISH_TEXTS.howItWorks;

function suggestFor(nMatches: number, nRecent: number, nBaseline: number, oChanges = {}) {
  const aMatches = createSampleMatches(0)
    .slice(0, nMatches)
    .map((oMatch) => ({ ...oMatch, championName: 'Ahri' }));
  return suggestBetterData(
    {
      windows: splitRecentAndBaseline(aMatches, nRecent, nBaseline),
      availableCount: nMatches,
      isMixingQueues: false,
      isMixingPositions: false,
      nowMs: 0,
      ...oChanges,
    },
    SPANISH_TEXTS,
  );
}

describe('how it works', () => {
  it('suggests nothing when the comparison is already reliable', () => {
    expect(suggestFor(40, 10, 30)).toEqual([]);
  });

  it('tells a setting that can be changed from matches that are missing', () => {
    expect(suggestFor(40, 5, 10)).toEqual([advice.compareMore(5), advice.widenBaseline(10)]);
    expect(suggestFor(16, 10, 30)).toEqual([advice.playMore(6)]);
  });

  it('warns about mixed positions and an old usual level', () => {
    const nHundredDaysMs = 100 * 86_400_000;
    const aSuggestions = suggestFor(40, 10, 30, { isMixingPositions: true, nowMs: nHundredDaysMs });
    expect(aSuggestions[0]).toBe(advice.choosePosition);
    expect(aSuggestions[1]).toMatch(/hace 12\d días/);
  });

  it('warns when the recent matches use other champions', () => {
    const aMatches = createSampleMatches(0).map((oMatch, nIndex) => ({
      ...oMatch,
      championName: nIndex < 4 ? 'Zed' : 'Ahri',
    }));
    const aSuggestions = suggestFor(40, 10, 30, {
      windows: splitRecentAndBaseline(aMatches, 10, 30),
    });
    expect(aSuggestions).toEqual([advice.newChampions(4, 10)]);
  });

  it('counts every difference once, also at the edges', () => {
    const aGroups = groupDifferences([-2, -1, 0, 0, 1, 2], 3, 5);
    expect(aGroups.map(({ count }) => count).reduce((nSum, nCount) => nSum + nCount)).toBe(6);
    expect(aGroups[2].count).toBe(2);
    expect(aGroups[4].end).toBeGreaterThan(3);
    expect(groupDifferences([0, 0], 0, 5)[2].count).toBe(2);
  });
});
