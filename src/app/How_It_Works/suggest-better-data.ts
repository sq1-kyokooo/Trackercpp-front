import type { AppTexts } from '../Language_Translation/texts/app-texts.model';
import { MatchWindows } from '../Performance_Trends/calculation/calculate-trends';

const RECOMMENDED_RECENT_COUNT = 10;
const RECOMMENDED_BASELINE_COUNT = 20;
const OLD_BASELINE_DAYS = 60;
const NEW_CHAMPION_SHARE = 0.3;
const MILLISECONDS_PER_DAY = 86_400_000;

export interface ComparisonConditions {
  windows: MatchWindows;
  availableCount: number; // Matches that pass the filters, compared or not
  isMixingQueues: boolean;
  isMixingPositions: boolean;
  nowMs: number;
}

// What this player can do so their comparison is more reliable. Empty when there is nothing to fix.
export function suggestBetterData(oConditions: ComparisonConditions, oTexts: AppTexts): string[] {
  const { windows, availableCount, isMixingQueues, isMixingPositions, nowMs } = oConditions;
  const { recentMatches, baselineMatches } = windows;
  const { advice } = oTexts.howItWorks;
  const aSuggestions: string[] = [];

  if (isMixingQueues) aSuggestions.push(advice.chooseQueue);
  if (isMixingPositions) aSuggestions.push(advice.choosePosition);

  const isEnoughForMoreRecent =
    availableCount >= RECOMMENDED_RECENT_COUNT + RECOMMENDED_BASELINE_COUNT;
  if (recentMatches.length < RECOMMENDED_RECENT_COUNT && isEnoughForMoreRecent) {
    aSuggestions.push(advice.compareMore(recentMatches.length));
  }

  if (baselineMatches.length < RECOMMENDED_BASELINE_COUNT) {
    const isLimitedBySettings = availableCount - recentMatches.length >= RECOMMENDED_BASELINE_COUNT;
    aSuggestions.push(
      isLimitedBySettings
        ? advice.widenBaseline(baselineMatches.length)
        : advice.playMore(baselineMatches.length),
    );
  }

  const mUsualChampions = new Set(baselineMatches.map((oMatch) => oMatch.championName));
  const nNewChampionMatches = recentMatches.filter(
    ({ championName }) => championName !== null && !mUsualChampions.has(championName),
  ).length;
  if (nNewChampionMatches / recentMatches.length >= NEW_CHAMPION_SHARE) {
    aSuggestions.push(advice.newChampions(nNewChampionMatches, recentMatches.length));
  }

  const nOldestMs = Math.min(...baselineMatches.map((oMatch) => oMatch.startedAtMs));
  const nOldestDays = Math.floor((nowMs - nOldestMs) / MILLISECONDS_PER_DAY);
  if (nOldestDays > OLD_BASELINE_DAYS) aSuggestions.push(advice.oldBaseline(nOldestDays));

  return aSuggestions;
}
