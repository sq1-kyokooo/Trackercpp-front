import { PlayedMatch } from '../../Match_Managment/played-match.model';
import {
  PERFORMANCE_METRICS,
  PerformanceMetric,
  addUp,
  calculateMetricValue,
} from './performance-metrics';
import { shuffleMatches } from './shuffle-matches';

export type TrendVerdict = 'better' | 'worse' | 'usual';

export interface MetricTrend {
  metric: PerformanceMetric;
  recentAverage: number;
  baselineAverage: number;
  changePercent: number | null; // null when the baseline is 0
  usualDifference: number; // Up to here, the change can be luck
  usualChangePercent: number | null; // The same, as a percent of the baseline
  verdict: TrendVerdict;
}

export interface MatchWindows {
  recentMatches: PlayedMatch[];
  baselineMatches: PlayedMatch[];
}

export interface ValueRange {
  low: number;
  high: number;
}

export const SMALLEST_BASELINE = 5;
const ROUNDING_ERROR = 1e-9;

// Expects matches newest first. The windows never overlap: a recent match must not
// be part of the average it is compared with.
export function splitRecentAndBaseline(
  aMatches: PlayedMatch[],
  nRecentCount: number,
  nBaselineCount: number,
): MatchWindows {
  return {
    recentMatches: aMatches.slice(0, nRecentCount),
    baselineMatches: aMatches.slice(nRecentCount, nRecentCount + nBaselineCount),
  };
}

// The first matches saved against the last ones, for the progress over the whole history.
export function splitFirstAndLast(aMatches: PlayedMatch[], nCount: number): MatchWindows {
  return { recentMatches: aMatches.slice(0, nCount), baselineMatches: aMatches.slice(-nCount) };
}

export function calculateEveryMetricTrend(oWindows: MatchWindows): MetricTrend[] {
  return PERFORMANCE_METRICS.map((oMetric) => calculateMetricTrend(oMetric, oWindows));
}

export function calculateMetricTrend(
  oMetric: PerformanceMetric,
  oWindows: MatchWindows,
): MetricTrend {
  const nRecentAverage = calculateMetricValue(oMetric, oWindows.recentMatches);
  const nBaselineAverage = calculateMetricValue(oMetric, oWindows.baselineMatches);
  const nDifference = nRecentAverage - nBaselineAverage;
  const { usualDifference } = shuffleMatches(oMetric, oWindows);
  const calculatePercent = (nValue: number) =>
    nBaselineAverage === 0 ? null : (nValue / nBaselineAverage) * 100;

  return {
    metric: oMetric,
    recentAverage: nRecentAverage,
    baselineAverage: nBaselineAverage,
    changePercent: calculatePercent(nDifference),
    usualDifference,
    usualChangePercent: calculatePercent(usualDifference),
    verdict: decideVerdict(nDifference, usualDifference, oMetric.isHigherBetter),
  };
}

// The clearest change, which is not always the largest: KDA moves a lot by luck, CS does not.
export function selectMostNotableTrend(aTrends: MetricTrend[]): MetricTrend | null {
  const measureClarity = (oTrend: MetricTrend) =>
    Math.abs(oTrend.recentAverage - oTrend.baselineAverage) /
    Math.max(oTrend.usualDifference, ROUNDING_ERROR);
  const aNotableTrends = aTrends.filter(
    (oTrend) => oTrend.verdict !== 'usual' && oTrend.changePercent !== null,
  );
  aNotableTrends.sort((oFirst, oSecond) => measureClarity(oSecond) - measureClarity(oFirst));
  return aNotableTrends[0] ?? null;
}

// The average of each match together with the ones before it, up to nCount. Expects and returns
// matches oldest first. The first ones have no average: they do not have enough matches behind.
export function calculateRollingAverages(
  oMetric: PerformanceMetric,
  aMatches: PlayedMatch[],
  nCount: number,
): (number | null)[] {
  return aMatches.map((bMatch, nIndex) =>
    nIndex + 1 < nCount
      ? null
      : calculateMetricValue(oMetric, aMatches.slice(nIndex + 1 - nCount, nIndex + 1)),
  );
}

// Where the middle half of the matches falls (from the first to the third quartile).
export function calculateMiddleHalf(
  oMetric: PerformanceMetric,
  aMatches: PlayedMatch[],
): ValueRange {
  const aValues = aMatches
    .map((oMatch) => calculateMetricValue(oMetric, [oMatch]))
    .sort((nFirst, nSecond) => nFirst - nSecond);
  return { low: readQuantile(aValues, 0.25), high: readQuantile(aValues, 0.75) };
}

export function calculateWinPercent(aMatches: PlayedMatch[]): number {
  if (aMatches.length === 0) return 0;
  return (addUp(aMatches.map((oMatch) => (oMatch.isWin ? 1 : 0))) / aMatches.length) * 100;
}

function readQuantile(aSortedValues: number[], nShare: number): number {
  if (aSortedValues.length === 0) return 0;
  const nPosition = (aSortedValues.length - 1) * nShare;
  const nBelow = aSortedValues[Math.floor(nPosition)];
  const nAbove = aSortedValues[Math.ceil(nPosition)];
  return nBelow + (nAbove - nBelow) * (nPosition - Math.floor(nPosition));
}

function decideVerdict(
  nDifference: number,
  nUsualDifference: number,
  isHigherBetter: boolean,
): TrendVerdict {
  if (Math.abs(nDifference) <= nUsualDifference + ROUNDING_ERROR) return 'usual';
  return nDifference > 0 === isHigherBetter ? 'better' : 'worse';
}
