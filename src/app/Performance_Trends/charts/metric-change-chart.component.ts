import { Component, computed, inject, input, output } from '@angular/core';
import { MetricTrend } from '../calculation/calculate-trends';
import { LanguageService } from '../../Language_Translation/language.service';
import { TranslatedLabelsService } from '../../Language_Translation/translated-labels.service';
import { formatChangePercent } from '../calculation/describe-trend';
import { MetricId } from '../calculation/performance-metrics';

const SMALLEST_SCALE_PERCENT = 20;

// One row per metric. Bars grow to the right when the player improved and to the left when
// they got worse, so more deaths go left although the number went up.
@Component({
  selector: 'app-metric-change-chart',
  templateUrl: './metric-change-chart.component.html',
  styleUrl: './metric-change-chart.component.css',
})
export class MetricChangeChartComponent {
  protected readonly svLanguage = inject(LanguageService);
  private readonly svLabels = inject(TranslatedLabelsService);

  readonly sgTrends = input.required<MetricTrend[]>({ alias: 'trends' });
  readonly sgSelectedMetricId = input.required<string>({ alias: 'selectedMetricId' });
  readonly evMetricSelected = output<MetricId>({ alias: 'metricSelected' });

  protected readonly cpRows = computed(() => {
    const aTrends = this.sgTrends();
    const oTexts = this.svLanguage.cpTexts();
    const nScalePercent = Math.max(
      SMALLEST_SCALE_PERCENT,
      ...aTrends.flatMap((oTrend) => [
        Math.abs(oTrend.changePercent ?? 0),
        oTrend.usualChangePercent ?? 0,
      ]),
    );
    return aTrends.map((oTrend) => {
      const nChangePercent = oTrend.changePercent ?? 0;
      return {
        metricId: oTrend.metric.id,
        name: this.svLabels.getMetricName(oTrend.metric),
        recentText: this.svLabels.formatMetricValue(oTrend.metric, oTrend.recentAverage),
        baselineText: this.svLabels.formatMetricValue(oTrend.metric, oTrend.baselineAverage),
        changeText: formatChangePercent(oTrend.changePercent, oTexts),
        verdict: oTrend.verdict,
        verdictText: oTexts.charts[oTrend.verdict],
        isImprovement: nChangePercent > 0 === oTrend.metric.isHigherBetter,
        usualWidthPercent: ((oTrend.usualChangePercent ?? 0) / nScalePercent) * 100,
        barWidthPercent: (Math.abs(nChangePercent) / nScalePercent) * 50,
      };
    });
  });
}
