import type { AppTexts } from '../../Language_Translation/texts/app-texts.model';
import { PlayedMatch } from '../../Match_Managment/played-match.model';

export type MetricId = keyof AppTexts['metrics'];

// A metric is an amount divided by something: CS by minutes, or kills and assists by deaths.
// Names and sentences are in Language_Translation/texts, under the same id.
export interface PerformanceMetric {
  id: MetricId;
  isHigherBetter: boolean;
  decimals: number;
  readAmount: (oMatch: PlayedMatch) => number;
  readDivisor: (oMatch: PlayedMatch) => number;
}

export const PERFORMANCE_METRICS: PerformanceMetric[] = [
  {
    id: 'creepScorePerMinute',
    isHigherBetter: true,
    decimals: 1,
    readAmount: (oMatch) => oMatch.creepScore,
    readDivisor: readMinutes,
  },
  {
    id: 'goldPerMinute',
    isHigherBetter: true,
    decimals: 0,
    readAmount: (oMatch) => oMatch.totalGold,
    readDivisor: readMinutes,
  },
  {
    id: 'damagePerMinute',
    isHigherBetter: true,
    decimals: 0,
    readAmount: (oMatch) => oMatch.totalDamage,
    readDivisor: readMinutes,
  },
  {
    id: 'visionPerMinute',
    isHigherBetter: true,
    decimals: 2,
    readAmount: (oMatch) => oMatch.visionPoints,
    readDivisor: readMinutes,
  },
  {
    id: 'killDeathAssistRatio',
    isHigherBetter: true,
    decimals: 1,
    readAmount: (oMatch) => oMatch.kills + oMatch.assists,
    readDivisor: (oMatch) => oMatch.deaths,
  },
  {
    id: 'deathsPerTenMinutes',
    isHigherBetter: false,
    decimals: 1,
    readAmount: (oMatch) => oMatch.deaths,
    readDivisor: (oMatch) => readMinutes(oMatch) / 10,
  },
];

// The value of one match, or the average of several: everything added up, then divided. This way a
// short match weighs less than a long one, and a deathless match does not distort the KDA.
export function calculateMetricValue(oMetric: PerformanceMetric, aMatches: PlayedMatch[]): number {
  return divideAmount(
    oMetric,
    addUp(aMatches.map(oMetric.readAmount)),
    addUp(aMatches.map(oMetric.readDivisor)),
  );
}

export function divideAmount(
  oMetric: PerformanceMetric,
  nAmount: number,
  nDivisor: number,
): number {
  // Without deaths, the KDA counts one: dividing by zero has no answer.
  if (oMetric.id === 'killDeathAssistRatio') return nAmount / Math.max(1, nDivisor);
  return nDivisor === 0 ? 0 : nAmount / nDivisor;
}

export function addUp(aValues: number[]): number {
  return aValues.reduce((nSum, nValue) => nSum + nValue, 0);
}

function readMinutes(oMatch: PlayedMatch): number {
  return oMatch.durationSeconds / 60;
}
