import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { ChampionPortraitComponent } from '../../Champion_Gallery/portrait/champion-portrait.component';
import { LanguageService } from '../../Language_Translation/language.service';
import { TranslatedLabelsService } from '../../Language_Translation/translated-labels.service';
import { PlayedMatch } from '../../Match_Managment/played-match.model';
import {
  MatchWindows,
  MetricTrend,
  calculateMiddleHalf,
  calculateRollingAverages,
} from '../calculation/calculate-trends';
import { calculateMetricValue } from '../calculation/performance-metrics';
import { calculateAxisTicks } from './calculate-axis-ticks';

const CHART_HEIGHT = 300;
const CHART_MARGIN = { top: 28, right: 16, bottom: 32, left: 52 };
const TOOLTIP_WIDTH = 236;
const MANY_MATCHES = 80; // From here on, the dots shrink so they do not cover the line

// Every match as a dot, and a line with the average of each one and those before it.

@Component({
  selector: 'app-metric-history-chart',
  imports: [ChampionPortraitComponent],
  templateUrl: './metric-history-chart.component.html',
  styleUrl: './metric-history-chart.component.css',
})
export class MetricHistoryChartComponent {
  protected readonly svLanguage = inject(LanguageService);
  protected readonly svLabels = inject(TranslatedLabelsService);

  readonly sgTrend = input.required<MetricTrend>({ alias: 'trend' });
  readonly sgMatches = input.required<PlayedMatch[]>({ alias: 'matches' }); // Newest first
  readonly sgWindows = input.required<MatchWindows>({ alias: 'windows' });

  private readonly sgFrame = viewChild.required<ElementRef<HTMLElement>>('elChartFrame');
  protected readonly sgWidth = signal(800);
  // The line draws itself once. After that, choosing another metric reshapes it.
  protected readonly sgIsLineDrawn = signal(false);
  protected readonly nHeight = CHART_HEIGHT;
  protected readonly oMargin = CHART_MARGIN;
  protected readonly nPlotBottom = CHART_HEIGHT - CHART_MARGIN.bottom;

  // Forgets the pointed match when the matches change.
  protected readonly sgPointedIndex = linkedSignal<MatchWindows, number | null>({
    source: this.sgWindows,
    computation: () => null,
  });

  // Oldest first, because time reads from left to right.
  private readonly cpMatchesInOrder = computed(() => [...this.sgMatches()].reverse());
  protected readonly cpDotRadius = computed(() =>
    this.cpMatchesInOrder().length > MANY_MATCHES ? 2.5 : 4,
  );
  protected readonly cpRollingCount = computed(() => this.sgWindows().recentMatches.length);

  private readonly cpAxisTickValues = computed(() => {
    const { metric } = this.sgTrend();
    return calculateAxisTicks(
      Math.max(...this.cpMatchesInOrder().map((oMatch) => calculateMetricValue(metric, [oMatch]))),
    );
  });

  protected readonly cpAxisTicks = computed(() =>
    this.cpAxisTickValues().map((nValue) => ({
      y: this.convertValueToY(nValue),
      text: this.svLabels.formatNumber(nValue, 2),
    })),
  );

  protected readonly cpPoints = computed(() => {
    const { metric } = this.sgTrend();
    const aMatches = this.cpMatchesInOrder();
    const aRollingAverages = calculateRollingAverages(metric, aMatches, this.cpRollingCount());
    return aMatches.map((oMatch, nIndex) => {
      const nValue = calculateMetricValue(metric, [oMatch]);
      const nRollingAverage = aRollingAverages[nIndex];
      return {
        matchId: oMatch.matchId,
        x: this.convertIndexToX(nIndex),
        y: this.convertValueToY(nValue),
        rollingY: nRollingAverage === null ? null : this.convertValueToY(nRollingAverage),
        rollingText:
          nRollingAverage === null
            ? null
            : this.svLabels.formatMetricValue(metric, nRollingAverage),
        isWin: oMatch.isWin,
        valueText: this.svLabels.formatMetricValue(metric, nValue),
        resultText: this.svLabels.describeResult(oMatch),
        championId: oMatch.championName,
        championName: this.svLabels.getChampionName(oMatch),
        resultWithChampion: this.svLabels.describeResultWithChampion(oMatch),
        dateText: this.svLabels.formatDate(oMatch.startedAtMs),
      };
    });
  });

  protected readonly cpLinePath = computed(() =>
    this.cpPoints()
      .filter((oPoint) => oPoint.rollingY !== null)
      .map((oPoint, nIndex) => `${nIndex === 0 ? 'M' : 'L'}${oPoint.x},${oPoint.rollingY}`)
      .join(' '),
  );

  protected readonly cpBaselineY = computed(() =>
    this.convertValueToY(this.sgTrend().baselineAverage),
  );
  protected readonly cpBaselineText = computed(() => {
    const { metric, baselineAverage } = this.sgTrend();
    const tAverage = this.svLabels.formatMetricValue(metric, baselineAverage);
    return this.svLanguage.cpTexts().charts.describeUsualAverage(tAverage);
  });
  protected readonly cpMiddleHalf = computed(() => {
    const oRange = calculateMiddleHalf(this.sgTrend().metric, this.sgWindows().baselineMatches);
    const nTop = this.convertValueToY(oRange.high);
    return { y: nTop, height: this.convertValueToY(oRange.low) - nTop };
  });
  protected readonly cpRecentStartX = computed(() =>
    this.findStartX(this.sgWindows().recentMatches.length),
  );
  protected readonly cpBaselineStartX = computed(() => {
    const { recentMatches, baselineMatches } = this.sgWindows();
    return this.findStartX(recentMatches.length + baselineMatches.length);
  });

  protected readonly cpPointedMatch = computed(() => {
    const nIndex = this.sgPointedIndex();
    return nIndex === null ? null : (this.cpPoints()[nIndex] ?? null);
  });
  protected readonly cpTooltipLeft = computed(() => {
    const nPointX = this.cpPointedMatch()?.x ?? 0;
    const isTooCloseToRightEdge = nPointX + TOOLTIP_WIDTH + 12 > this.sgWidth();
    return isTooCloseToRightEdge ? Math.max(0, nPointX - TOOLTIP_WIDTH - 12) : nPointX + 12;
  });

  constructor() {
    const svDestroy = inject(DestroyRef);
    afterNextRender(() => {
      const oResizeObserver = new ResizeObserver(([oEntry]) =>
        this.sgWidth.set(Math.max(280, oEntry.contentRect.width)),
      );
      oResizeObserver.observe(this.sgFrame().nativeElement);
      svDestroy.onDestroy(() => oResizeObserver.disconnect());
    });
  }

  protected pointAtNearestMatch(evPointer: PointerEvent): void {
    const nLastIndex = this.cpPoints().length - 1;
    const nPointerX = evPointer.clientX - this.sgFrame().nativeElement.getBoundingClientRect().left;
    const nPlotShare = (nPointerX - CHART_MARGIN.left - 12) / this.calculatePlotWidth();
    this.sgPointedIndex.set(clampNumber(Math.round(nPlotShare * nLastIndex), 0, nLastIndex));
  }

  protected movePointedMatchWithKeyboard(evKey: KeyboardEvent): void {
    const nLastIndex = this.cpPoints().length - 1;
    const nCurrentIndex = this.sgPointedIndex() ?? nLastIndex;
    if (evKey.key === 'ArrowLeft') this.sgPointedIndex.set(Math.max(0, nCurrentIndex - 1));
    else if (evKey.key === 'ArrowRight') {
      this.sgPointedIndex.set(Math.min(nLastIndex, nCurrentIndex + 1));
    } else if (evKey.key === 'Escape') this.sgPointedIndex.set(null);
    else return;
    evKey.preventDefault();
  }

  private calculatePlotWidth(): number {
    // 12px of air on each side, so the first and last dots do not touch the edges.
    return this.sgWidth() - CHART_MARGIN.left - CHART_MARGIN.right - 24;
  }

  // Halfway between the last nCount matches and the one before them.
  private findStartX(nCount: number): number {
    const nFirstIndex = this.cpMatchesInOrder().length - nCount;
    if (nFirstIndex <= 0) return CHART_MARGIN.left;
    return (this.convertIndexToX(nFirstIndex - 1) + this.convertIndexToX(nFirstIndex)) / 2;
  }

  private convertIndexToX(nIndex: number): number {
    const nLastIndex = Math.max(1, this.cpMatchesInOrder().length - 1);
    return CHART_MARGIN.left + 12 + (nIndex / nLastIndex) * this.calculatePlotWidth();
  }

  private convertValueToY(nValue: number): number {
    const nHighestTick = this.cpAxisTickValues().at(-1)!;
    const nPlotHeight = this.nPlotBottom - CHART_MARGIN.top;
    return this.nPlotBottom - (nValue / nHighestTick) * nPlotHeight;
  }
}

function clampNumber(nValue: number, nMinimum: number, nMaximum: number): number {
  return Math.min(nMaximum, Math.max(nMinimum, nValue));
}
