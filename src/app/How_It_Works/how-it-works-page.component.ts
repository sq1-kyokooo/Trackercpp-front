import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppSettingsService } from '../App_Settings/app-settings.service';
import { ChampionPortraitComponent } from '../Champion_Gallery/portrait/champion-portrait.component';
import { LanguageService } from '../Language_Translation/language.service';
import { TranslatedLabelsService } from '../Language_Translation/translated-labels.service';
import { MatchFilterBarComponent } from '../Match_Managment/filters/match-filter-bar.component';
import { ALL_OPTIONS, MatchFiltersService } from '../Match_Managment/filters/match-filters.service';
import { PlayedMatch, isRemake } from '../Match_Managment/played-match.model';
import { createSampleMatches } from '../Match_Managment/sample_data/create-sample-matches';
import { SavedMatchesService } from '../Match_Managment/saved-matches.service';
import {
  SMALLEST_BASELINE,
  calculateEveryMetricTrend,
  calculateMiddleHalf,
  splitRecentAndBaseline,
} from '../Performance_Trends/calculation/calculate-trends';
import {
  MetricId,
  PERFORMANCE_METRICS,
  addUp,
  calculateMetricValue,
} from '../Performance_Trends/calculation/performance-metrics';
import { SHUFFLE_COUNT, shuffleMatches } from '../Performance_Trends/calculation/shuffle-matches';
import { MetricHistoryChartComponent } from '../Performance_Trends/charts/metric-history-chart.component';
import { ShuffleChartComponent } from './charts/shuffle-chart.component';
import { suggestBetterData } from './suggest-better-data';

const DOT_LANES = 5; // Dots of similar matches go at different heights, so they do not overlap

// Explains every calculation of the trends screen with the player's own matches.
@Component({
  selector: 'app-how-it-works-page',
  imports: [
    ChampionPortraitComponent,
    MatchFilterBarComponent,
    MetricHistoryChartComponent,
    RouterLink,
    ShuffleChartComponent,
  ],
  templateUrl: './how-it-works-page.component.html',
  styleUrl: './how-it-works-page.component.css',
})
export class HowItWorksPageComponent {
  protected readonly svLanguage = inject(LanguageService);
  protected readonly svLabels = inject(TranslatedLabelsService);
  protected readonly svMatches = inject(SavedMatchesService);
  private readonly svFilters = inject(MatchFiltersService);
  private readonly svSettings = inject(AppSettingsService);

  protected readonly aMetrics = PERFORMANCE_METRICS;
  protected readonly sgMetricId = signal<MetricId>(PERFORMANCE_METRICS[0].id);
  private readonly cpMetric = computed(() =>
    PERFORMANCE_METRICS.find(({ id }) => id === this.sgMetricId())!,
  );

  protected readonly cpIsUsingOwnMatches = computed(
    () =>
      this.svFilters.cpFilteredMatchesWithoutRemakes().length >=
      this.svSettings.sgSettings().recentMatchCount + SMALLEST_BASELINE,
  );
  // Which matches are left after each filter.
  private readonly cpSelection = computed(() => {
    if (this.cpIsUsingOwnMatches()) {
      return {
        saved: this.svMatches.cpActivePlayerMatches(),
        similar: this.svFilters.cpFilteredMatches(),
      };
    }
    const aSampleMatches = createSampleMatches(Date.now());
    return {
      saved: aSampleMatches,
      similar: aSampleMatches.filter(
        ({ queueId, teamPosition }) => queueId === 420 && teamPosition === 'MIDDLE',
      ),
    };
  });
  protected readonly cpValidMatches = computed(() =>
    this.cpSelection().similar.filter((oMatch) => !isRemake(oMatch)),
  );
  protected readonly cpWindows = computed(() => {
    const { recentMatchCount, baselineMatchCount } = this.svSettings.sgSettings();
    return splitRecentAndBaseline(this.cpValidMatches(), recentMatchCount, baselineMatchCount);
  });
  private readonly cpTrends = computed(() => calculateEveryMetricTrend(this.cpWindows()));
  protected readonly cpTrend = computed(() =>
    this.cpTrends().find(({ metric }) => metric.id === this.sgMetricId())!,
  );

  protected readonly cpFiltersText = computed(() => {
    const { filters } = this.svLanguage.cpTexts();
    const tQueue = this.svFilters.cpSelectedQueue();
    const tPosition = this.svFilters.cpSelectedPosition();
    return this.svLabels.joinDetails([
      tQueue === ALL_OPTIONS
        ? `${filters.queue}: ${filters.all}`
        : this.svLabels.getQueueName(Number(tQueue)),
      tPosition === ALL_OPTIONS
        ? `${filters.position}: ${filters.all}`
        : this.svLabels.getPositionName(tPosition),
    ]);
  });

  protected readonly cpSelectionRows = computed(() => {
    const oTexts = this.svLanguage.cpTexts().howItWorks;
    const { saved, similar } = this.cpSelection();
    const { recentMatches, baselineMatches } = this.cpWindows();
    return [
      { name: oTexts.savedMatches, count: saved.length },
      { name: oTexts.similarMatches, count: similar.length },
      { name: oTexts.validMatches, count: this.cpValidMatches().length },
      { name: oTexts.baselineMatches, count: baselineMatches.length },
      { name: oTexts.recentMatches, count: recentMatches.length },
    ].map((oRow) => ({ ...oRow, widthPercent: (oRow.count / saved.length) * 100 }));
  });

  protected readonly cpNewestMatch = computed(() => this.cpWindows().recentMatches[0]);
  protected readonly cpNewestDivision = computed(() =>
    this.describeDivision([this.cpNewestMatch()]),
  );

  protected readonly cpRecentDivision = computed(() =>
    this.describeDivision(this.cpWindows().recentMatches),
  );
  protected readonly cpRecentBars = computed(() => {
    const { recentMatches } = this.cpWindows();
    const aValues = recentMatches.map((oMatch) => calculateMetricValue(this.cpMetric(), [oMatch]));
    const nHighestValue = Math.max(...aValues) || 1;
    return {
      averageLeft: (this.cpTrend().recentAverage / nHighestValue) * 100,
      rows: recentMatches.map((oMatch, nIndex) => ({
        match: oMatch,
        ...this.describeDivision([oMatch]),
        widthPercent: (aValues[nIndex] / nHighestValue) * 100,
      })),
    };
  });
  // Null when both averages look the same once rounded: there would be nothing to explain.
  protected readonly cpSimpleAverageSentence = computed(() => {
    const { recentMatches } = this.cpWindows();
    const oMetric = this.cpMetric();
    const nSimpleAverage =
      addUp(recentMatches.map((oMatch) => calculateMetricValue(oMetric, [oMatch]))) /
      recentMatches.length;
    const tSimple = this.svLabels.formatPreciseValue(oMetric, nSimpleAverage);
    const tReal = this.svLabels.formatPreciseValue(oMetric, this.cpTrend().recentAverage);
    return tSimple === tReal
      ? null
      : this.svLanguage.cpTexts().howItWorks.describeSimpleAverage(tSimple, tReal);
  });

  protected readonly cpRange = computed(() => {
    const oMetric = this.cpMetric();
    const { baselineMatches } = this.cpWindows();
    const aDots = baselineMatches
      .map((oMatch) => ({ match: oMatch, value: calculateMetricValue(oMetric, [oMatch]) }))
      .sort((oFirst, oSecond) => oFirst.value - oSecond.value);
    const nLowest = aDots[0].value;
    const nHighest = aDots.at(-1)!.value;
    const convertToLeft = (nValue: number) =>
      nHighest === nLowest ? 50 : 3 + ((nValue - nLowest) / (nHighest - nLowest)) * 94;
    const { low, high } = calculateMiddleHalf(oMetric, baselineMatches);
    const formatValue = (nValue: number) => this.svLabels.formatPreciseValue(oMetric, nValue);
    return {
      sentence: this.svLanguage
        .cpTexts()
        .howItWorks.describeRange(baselineMatches.length, formatValue(low), formatValue(high)),
      zoneLeft: convertToLeft(low),
      zoneWidth: convertToLeft(high) - convertToLeft(low),
      averageLeft: convertToLeft(this.cpTrend().baselineAverage),
      averageText: formatValue(this.cpTrend().baselineAverage),
      lowestText: formatValue(nLowest),
      highestText: formatValue(nHighest),
      dots: aDots.map(({ match, value }, nIndex) => ({
        matchId: match.matchId,
        left: convertToLeft(value),
        top: 18 + ((nIndex * 2) % DOT_LANES) * 16,
        isWin: match.isWin,
        description: `${formatValue(value)}\n${this.svLabels.describeResultWithChampion(match)}\n${this.svLabels.formatDate(match.startedAtMs)}`,
      })),
    };
  });

  protected readonly cpShuffles = computed(() => shuffleMatches(this.cpMetric(), this.cpWindows()));
  protected readonly cpLuckTexts = computed(() => {
    const oTexts = this.svLanguage.cpTexts().howItWorks;
    const { recentMatches, baselineMatches } = this.cpWindows();
    const { metric, recentAverage, baselineAverage, usualDifference, verdict } = this.cpTrend();
    return {
      shuffles: oTexts.describeShuffles(
        recentMatches.length,
        recentMatches.length + baselineMatches.length,
        this.svLabels.formatNumber(SHUFFLE_COUNT),
      ),
      conclusion: oTexts.describeLuck(
        this.svLabels.formatPreciseValue(metric, usualDifference),
        this.svLabels.formatPreciseChange(metric, recentAverage - baselineAverage),
      ),
      verdict: oTexts.luckVerdicts[verdict],
    };
  });

  // The most precise metric first.
  protected readonly cpPrecisionRows = computed(() => {
    const aRows = this.cpTrends()
      .filter(({ usualChangePercent }) => usualChangePercent !== null)
      .map((oTrend) => ({
        name: this.svLabels.getMetricName(oTrend.metric),
        percent: oTrend.usualChangePercent!,
      }))
      .sort((oFirst, oSecond) => oFirst.percent - oSecond.percent);
    const nLargest = aRows.at(-1)?.percent || 1;
    return aRows.map(({ name, percent }) => ({
      name,
      widthPercent: (percent / nLargest) * 100,
      text: this.svLanguage.cpTexts().charts.formatPercent(this.svLabels.formatNumber(percent)),
    }));
  });

  protected readonly cpSuggestions = computed(() =>
    suggestBetterData(
      {
        windows: this.cpWindows(),
        availableCount: this.cpValidMatches().length,
        isMixingQueues: this.svFilters.cpSelectedQueue() === ALL_OPTIONS,
        isMixingPositions: this.svFilters.cpSelectedPosition() === ALL_OPTIONS,
        nowMs: Date.now(),
      },
      this.svLanguage.cpTexts(),
    ),
  );
  protected readonly cpGeneralAdvice = computed(() =>
    Object.values(this.svLanguage.cpTexts().howItWorks.generalAdvice),
  );

  protected changeMetric(evChange: Event): void {
    this.sgMetricId.set((evChange.target as HTMLSelectElement).value as MetricId);
  }

  // "200 CS / 25.5 minutes" and its result.
  private describeDivision(aMatches: PlayedMatch[]): { division: string; value: string } {
    const oMetric = this.cpMetric();
    const { amount, divisor } = this.svLanguage.cpTexts().howItWorks.units[oMetric.id];
    const isDividedByDeaths = oMetric.id === 'killDeathAssistRatio';
    const nDivisor = addUp(aMatches.map(oMetric.readDivisor));
    const tAmount = this.svLabels.formatNumber(addUp(aMatches.map(oMetric.readAmount)));
    const tDivisor = isDividedByDeaths
      ? this.svLabels.formatNumber(Math.max(1, nDivisor))
      : this.svLabels.formatNumber(nDivisor, 2);
    return {
      division: `${tAmount} ${amount} / ${tDivisor} ${divisor}`,
      value: this.svLabels.formatPreciseValue(oMetric, calculateMetricValue(oMetric, aMatches)),
    };
  }
}
