import type { AppTexts } from '../../Language_Translation/texts/app-texts.model';
import {
  MatchWindows,
  MetricTrend,
  calculateWinPercent,
  selectMostNotableTrend,
} from './calculate-trends';
import { describeTrendInOneSentence } from './describe-trend';

export interface PerformanceInterpretation {
  headline: string;
  details: string[];
}

export function interpretTrends(
  aTrends: MetricTrend[],
  oWindows: MatchWindows,
  oTexts: AppTexts,
): PerformanceInterpretation {
  const nRecentCount = oWindows.recentMatches.length;
  const oMainTrend = selectMostNotableTrend(aTrends);
  const tHeadline = oMainTrend
    ? describeTrendInOneSentence(oMainTrend, nRecentCount, oTexts)
    : oTexts.interpretation.everythingUsual(nRecentCount);

  // Advice only makes sense when something got clearly worse.
  const aAdvice =
    oMainTrend?.verdict === 'worse' ? [oTexts.metrics[oMainTrend.metric.id].advice] : [];
  return {
    headline: tHeadline,
    details: [
      ...aAdvice,
      ...describeOtherChanges(aTrends, oMainTrend, oTexts),
      describeWinChange(oWindows, oTexts),
    ],
  };
}

function describeOtherChanges(
  aTrends: MetricTrend[],
  oMainTrend: MetricTrend | null,
  oTexts: AppTexts,
): string[] {
  const aSentences = (['better', 'worse'] as const).flatMap((tVerdict) => {
    const aNames = aTrends
      .filter((oTrend) => oTrend !== oMainTrend && oTrend.verdict === tVerdict)
      .map((oTrend) => oTexts.metrics[oTrend.metric.id].name);
    if (aNames.length === 0) return [];
    const tJoinedNames = new Intl.ListFormat(oTexts.localeCode).format(aNames);
    const isSameDirection = oMainTrend?.verdict === tVerdict;
    return [
      oTexts.interpretation.describeOthers(
        tJoinedNames,
        aNames.length,
        tVerdict === 'better',
        isSameDirection,
      ),
    ];
  });
  return aSentences.length > 0 ? aSentences : [oTexts.interpretation.restIsUsual];
}

function describeWinChange(oWindows: MatchWindows, oTexts: AppTexts): string {
  const { recentMatches, baselineMatches } = oWindows;
  return oTexts.interpretation.describeWins(
    recentMatches.filter((oMatch) => oMatch.isWin).length,
    recentMatches.length,
    Math.round(calculateWinPercent(baselineMatches)),
  );
}
