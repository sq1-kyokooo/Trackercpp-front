import type { MatchWindows } from './calculate-trends';
import { PerformanceMetric, addUp, divideAmount } from './performance-metrics';
import { createRepeatableRandomGenerator } from './repeatable-random';

export const SHUFFLE_COUNT = 5000;
const LUCK_SHARE = 0.95; // A change is only announced when luck alone would rarely reach it

export interface ShuffleResult {
  differences: number[]; // Recent minus baseline, in each shuffle
  usualDifference: number; // 95 % of the shuffles stay at this distance from zero, or closer
}

// How much can the recent average differ from the baseline by luck alone? All the matches are mixed
// and split again at random into two groups of the same sizes, many times (a permutation test).
// It assumes nothing about the shape of the data, so it also works for irregular metrics like KDA.
// It does assume that matches do not depend on each other: streaks of similar ones add false alarms.
export function shuffleMatches(
  oMetric: PerformanceMetric,
  { recentMatches, baselineMatches }: MatchWindows,
): ShuffleResult {
  const aMatches = [...recentMatches, ...baselineMatches];
  const aAmounts = aMatches.map(oMetric.readAmount);
  const aDivisors = aMatches.map(oMetric.readDivisor);
  const nTotalAmount = addUp(aAmounts);
  const nTotalDivisor = addUp(aDivisors);
  // Always the same shuffles: the verdict must not change when the page is reloaded.
  const generateNumber = createRepeatableRandomGenerator(7);
  const aOrder = aMatches.map((bMatch, nIndex) => nIndex);

  const aDifferences = Array.from({ length: SHUFFLE_COUNT }, () => {
    let nAmount = 0;
    let nDivisor = 0;
    for (let nPlace = 0; nPlace < recentMatches.length; nPlace++) {
      const nChosen = nPlace + Math.floor(generateNumber() * (aOrder.length - nPlace));
      [aOrder[nPlace], aOrder[nChosen]] = [aOrder[nChosen], aOrder[nPlace]];
      nAmount += aAmounts[aOrder[nPlace]];
      nDivisor += aDivisors[aOrder[nPlace]];
    }
    return (
      divideAmount(oMetric, nAmount, nDivisor) -
      divideAmount(oMetric, nTotalAmount - nAmount, nTotalDivisor - nDivisor)
    );
  });

  const aDistances = aDifferences.map(Math.abs).sort((nFirst, nSecond) => nFirst - nSecond);
  // The real order counts as one more shuffle, so false alarms never go over 5 %.
  return {
    differences: aDifferences,
    usualDifference: aDistances[Math.ceil((SHUFFLE_COUNT + 1) * LUCK_SHARE) - 1],
  };
}
