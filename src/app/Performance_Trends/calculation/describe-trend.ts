import type { AppTexts } from '../../Language_Translation/texts/app-texts.model';
import { MetricTrend } from './calculate-trends';

export function describeTrendInOneSentence(
  oTrend: MetricTrend,
  nRecentCount: number,
  oTexts: AppTexts,
): string {
  const nChangePercent = oTrend.changePercent ?? 0;
  const nRoundedPercent = Math.abs(Math.round(nChangePercent));
  const oMetricTexts = oTexts.metrics[oTrend.metric.id];
  const tChange =
    nChangePercent > 0
      ? oMetricTexts.describeRise(nRoundedPercent)
      : oMetricTexts.describeFall(nRoundedPercent);
  return oTexts.interpretation.describeMainChange(tChange, nRecentCount);
}

export function formatChangePercent(nChangePercent: number | null, oTexts: AppTexts): string {
  if (nChangePercent === null) return oTexts.charts.noBaseline;
  const nRounded = Math.round(nChangePercent);
  return oTexts.charts.formatPercent(nRounded > 0 ? `+${nRounded}` : String(nRounded));
}
