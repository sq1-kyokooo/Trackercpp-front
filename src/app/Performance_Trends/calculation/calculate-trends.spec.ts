import { createSampleMatches } from '../../Match_Managment/sample_data/create-sample-matches';
import { ENGLISH_TEXTS } from '../../Language_Translation/texts/english-texts';
import { JAPANESE_TEXTS } from '../../Language_Translation/texts/japanese-texts';
import { SPANISH_TEXTS } from '../../Language_Translation/texts/spanish-texts';
import { PlayedMatch } from '../../Match_Managment/played-match.model';
import { calculateAxisTicks } from '../charts/calculate-axis-ticks';
import {
  calculateEveryMetricTrend,
  calculateMetricTrend,
  calculateMiddleHalf,
  calculateRollingAverages,
  selectMostNotableTrend,
  splitFirstAndLast,
  splitRecentAndBaseline,
} from './calculate-trends';
import { interpretTrends } from './interpret-trends';
import { PERFORMANCE_METRICS, calculateMetricValue } from './performance-metrics';
import { createRepeatableRandomGenerator } from './repeatable-random';

const oTemplateMatch: PlayedMatch = {
  ...createSampleMatches(0)[0],
  durationSeconds: 1800,
  creepScore: 210,
  deaths: 3,
  isWin: true,
};

function createMatches(nCount: number, oChanges: Partial<PlayedMatch> = {}): PlayedMatch[] {
  return Array.from({ length: nCount }, () => ({ ...oTemplateMatch, ...oChanges }));
}

function findTrend(aMatches: PlayedMatch[], tMetricId: string) {
  const aTrends = calculateEveryMetricTrend(splitRecentAndBaseline(aMatches, 5, 20));
  return aTrends.find((oTrend) => oTrend.metric.id === tMetricId)!;
}

describe('trend calculation', () => {
  it('compares the recent matches with the ones before them, without overlap', () => {
    const aMatches = createSampleMatches(0);
    const oWindows = splitRecentAndBaseline(aMatches, 5, 20);
    expect(oWindows.recentMatches).toEqual(aMatches.slice(0, 5));
    expect(oWindows.baselineMatches).toEqual(aMatches.slice(5, 25));
  });

  it('calculates per-minute averages and the percent change', () => {
    const oTrend = findTrend(
      [...createMatches(5, { creepScore: 180 }), ...createMatches(20)],
      'creepScorePerMinute',
    );
    expect(oTrend.recentAverage).toBeCloseTo(6);
    expect(oTrend.baselineAverage).toBeCloseTo(7);
    expect(oTrend.changePercent).toBeCloseTo(-14.29, 1);
    expect(oTrend.verdict).toBe('worse');
  });

  it('says that dying more is worse', () => {
    const aMatches = [...createMatches(5, { deaths: 6 }), ...createMatches(20)];
    const oTrend = findTrend(aMatches, 'deathsPerTenMinutes');
    expect(oTrend.changePercent).toBeCloseTo(100);
    expect(oTrend.verdict).toBe('worse');
  });

  it('calls a small change usual when the player already varies that much', () => {
    const aIrregularMatches = Array.from({ length: 20 }, (bUnusedValue, nIndex) => ({
      ...oTemplateMatch,
      creepScore: nIndex % 2 === 0 ? 150 : 270,
    }));
    const oTrend = findTrend(
      [...createMatches(5, { creepScore: 200 }), ...aIrregularMatches],
      'creepScorePerMinute',
    );
    expect(oTrend.verdict).toBe('usual');
  });

  it('adds up the matches before dividing, so a short match weighs less', () => {
    const oCreepScore = PERFORMANCE_METRICS.find(({ id }) => id === 'creepScorePerMinute')!;
    const [oLong] = createMatches(1, { durationSeconds: 2400, creepScore: 320 });
    const [oShort] = createMatches(1, { durationSeconds: 600, creepScore: 20 });
    expect(calculateMetricValue(oCreepScore, [oLong, oShort])).toBeCloseTo(6.8); // 340 / 50
  });

  it('does not let a deathless match inflate the KDA', () => {
    const oKda = PERFORMANCE_METRICS.find(({ id }) => id === 'killDeathAssistRatio')!;
    const oDeathless = { ...oTemplateMatch, kills: 10, assists: 10, deaths: 0 };
    const oNormal = { ...oTemplateMatch, kills: 5, assists: 5, deaths: 5 };
    expect(calculateMetricValue(oKda, [oDeathless])).toBe(20);
    expect(calculateMetricValue(oKda, [oDeathless, oNormal])).toBe(6); // 30 / 5, and not 11
  });

  it('rarely announces a change when nothing changed', () => {
    const generateNumber = createRepeatableRandomGenerator(99);
    const nTrials = 300;
    let nFalseAlarms = 0;
    for (let nTrial = 0; nTrial < nTrials; nTrial++) {
      const aMatches = createMatches(25).map((oMatch) => ({
        ...oMatch,
        kills: Math.floor(generateNumber() * 12),
        deaths: Math.floor(generateNumber() * 9),
      }));
      const oKda = PERFORMANCE_METRICS.find(({ id }) => id === 'killDeathAssistRatio')!;
      const oTrend = calculateMetricTrend(oKda, splitRecentAndBaseline(aMatches, 5, 20));
      if (oTrend.verdict !== 'usual') nFalseAlarms++;
    }
    expect(nFalseAlarms / nTrials).toBeGreaterThan(0.01);
    expect(nFalseAlarms / nTrials).toBeLessThan(0.09); // 5 % is expected
  });

  it('finds the same limit as trying every possible split', () => {
    const oKda = PERFORMANCE_METRICS.find(({ id }) => id === 'killDeathAssistRatio')!;
    const aMatches = createSampleMatches(0).slice(0, 12);
    const aDistances: number[] = [];
    for (let nSplit = 0; nSplit < 2 ** 12; nSplit++) {
      const aChosen = aMatches.filter((bMatch, nIndex) => (nSplit >> nIndex) % 2 === 1);
      if (aChosen.length !== 4) continue;
      const aOthers = aMatches.filter((oMatch) => !aChosen.includes(oMatch));
      aDistances.push(
        Math.abs(calculateMetricValue(oKda, aChosen) - calculateMetricValue(oKda, aOthers)),
      );
    }
    aDistances.sort((nFirst, nSecond) => nFirst - nSecond);
    const nExactLimit = aDistances[Math.ceil(aDistances.length * 0.95) - 1];
    const { usualDifference } = calculateMetricTrend(oKda, splitRecentAndBaseline(aMatches, 4, 8));
    expect(aDistances.length).toBe(495);
    expect(Math.abs(usualDifference / nExactLimit - 1)).toBeLessThan(0.05);
  });

  it('gives the same result every time', () => {
    const oWindows = splitRecentAndBaseline(createSampleMatches(0), 10, 30);
    const readResult = () =>
      calculateEveryMetricTrend(oWindows).map((oTrend) => oTrend.usualDifference);
    expect(readResult()).toEqual(readResult());
  });

  it('calculates the rolling average only when there are enough matches behind', () => {
    const oCreepScore = PERFORMANCE_METRICS.find(({ id }) => id === 'creepScorePerMinute')!;
    const aMatches = [150, 180, 210, 240].map((creepScore) => ({ ...oTemplateMatch, creepScore }));
    expect(calculateRollingAverages(oCreepScore, aMatches, 2)).toEqual([null, 5.5, 6.5, 7.5]);
  });

  it('finds the middle half of the matches', () => {
    const oCreepScore = PERFORMANCE_METRICS.find(({ id }) => id === 'creepScorePerMinute')!;
    const aMatches = [300, 30, 90, 150, 60].map((creepScore) => ({
      ...oTemplateMatch,
      creepScore,
    }));
    expect(calculateMiddleHalf(oCreepScore, aMatches)).toEqual({ low: 2, high: 5 });
  });

  it('compares the first saved matches with the last ones', () => {
    const aMatches = createSampleMatches(0);
    const { recentMatches, baselineMatches } = splitFirstAndLast(aMatches, 10);
    expect(recentMatches).toEqual(aMatches.slice(0, 10));
    expect(baselineMatches).toEqual(aMatches.slice(-10));
  });

  it('has no percent when the baseline is zero', () => {
    const aMatches = [...createMatches(5), ...createMatches(20, { deaths: 0 })];
    expect(findTrend(aMatches, 'deathsPerTenMinutes').changePercent).toBeNull();
  });

  it('writes the most notable change as the headline', () => {
    const oWindows = splitRecentAndBaseline(
      [...createMatches(5, { creepScore: 180 }), ...createMatches(20)],
      5,
      20,
    );
    const aTrends = calculateEveryMetricTrend(oWindows);
    expect(selectMostNotableTrend(aTrends)!.metric.id).toBe('creepScorePerMinute');
    expect(interpretTrends(aTrends, oWindows, SPANISH_TEXTS).headline).toBe(
      'Tu CS por minuto bajó un 14\u00a0% en tus últimas 5 partidas',
    );
    expect(interpretTrends(aTrends, oWindows, ENGLISH_TEXTS).headline).toBe(
      'Your CS per minute fell 14% in your last 5 matches',
    );
    expect(interpretTrends(aTrends, oWindows, JAPANESE_TEXTS).headline).toBe(
      '直近5試合で毎分CSが14%低下',
    );
  });

  it('uses round axis ticks that cover the highest value', () => {
    expect(calculateAxisTicks(8.3)).toEqual([0, 5, 10]);
    expect(calculateAxisTicks(860)).toEqual([0, 500, 1000]);
    expect(calculateAxisTicks(0.9)).toEqual([0, 0.5, 1]);
  });
});
