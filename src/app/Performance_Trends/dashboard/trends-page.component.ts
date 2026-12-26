import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppSettingsService } from '../../App_Settings/app-settings.service';
import { ChampionMovingWallComponent } from '../../Champion_Gallery/moving_wall/champion-moving-wall.component';
import { ChampionPortraitComponent } from '../../Champion_Gallery/portrait/champion-portrait.component';
import { ChampionSplashArtComponent } from '../../Champion_Gallery/splash_art/champion-splash-art.component';
import { LanguageService } from '../../Language_Translation/language.service';
import { TranslatedLabelsService } from '../../Language_Translation/translated-labels.service';
import { MatchFilterBarComponent } from '../../Match_Managment/filters/match-filter-bar.component';
import { MatchFiltersService } from '../../Match_Managment/filters/match-filters.service';
import { findMostPlayedChampion } from '../../Match_Managment/summarize-matches';
import { SampleDataService } from '../../Match_Managment/sample_data/sample-data.service';
import { SavedMatchesService } from '../../Match_Managment/saved-matches.service';
import { UpdateMatchesButtonComponent } from '../../Match_Managment/update/update-matches-button.component';
import { SavedPlayersService } from '../../User_Managment/saved-players.service';
import { PlayerSearchFormComponent } from '../../User_Managment/search/player-search-form.component';
import {
  SMALLEST_BASELINE,
  calculateEveryMetricTrend,
  selectMostNotableTrend,
  calculateMetricTrend,
  splitFirstAndLast,
  splitRecentAndBaseline,
} from '../calculation/calculate-trends';
import { formatChangePercent } from '../calculation/describe-trend';
import { interpretTrends } from '../calculation/interpret-trends';
import { MetricId, PERFORMANCE_METRICS } from '../calculation/performance-metrics';
import { MetricChangeChartComponent } from '../charts/metric-change-chart.component';
import { MetricHistoryChartComponent } from '../charts/metric-history-chart.component';

@Component({
  selector: 'app-trends-page',
  imports: [
    RouterLink,
    ChampionMovingWallComponent,
    ChampionPortraitComponent,
    ChampionSplashArtComponent,
    MatchFilterBarComponent,
    UpdateMatchesButtonComponent,
    PlayerSearchFormComponent,
    MetricChangeChartComponent,
    MetricHistoryChartComponent,
  ],
  templateUrl: './trends-page.component.html',
  styleUrl: './trends-page.component.css',
})
export class TrendsPageComponent {
  protected readonly svLanguage = inject(LanguageService);
  protected readonly svLabels = inject(TranslatedLabelsService);
  protected readonly svPlayers = inject(SavedPlayersService);
  protected readonly svMatches = inject(SavedMatchesService);
  protected readonly svFilters = inject(MatchFiltersService);
  protected readonly svSampleData = inject(SampleDataService);
  private readonly svSettings = inject(AppSettingsService);

  protected readonly cpWindows = computed(() => {
    const { recentMatchCount, baselineMatchCount } = this.svSettings.sgSettings();
    return splitRecentAndBaseline(
      this.svFilters.cpFilteredMatchesWithoutRemakes(),
      recentMatchCount,
      baselineMatchCount,
    );
  });
  protected readonly cpMissingMatchCount = computed(() => {
    const nNeeded = this.svSettings.sgSettings().recentMatchCount + SMALLEST_BASELINE;
    return Math.max(0, nNeeded - this.svFilters.cpFilteredMatchesWithoutRemakes().length);
  });

  protected readonly cpTrends = computed(() => calculateEveryMetricTrend(this.cpWindows()));
  protected readonly cpInterpretation = computed(() =>
    interpretTrends(this.cpTrends(), this.cpWindows(), this.svLanguage.cpTexts()),
  );

  protected readonly cpFeaturedChampion = computed(() =>
    findMostPlayedChampion(this.cpWindows().recentMatches),
  );
  // Tints the banner blue or red, like the main change.
  protected readonly cpBannerTint = computed(() => {
    const tVerdict = selectMostNotableTrend(this.cpTrends())?.verdict;
    if (tVerdict === undefined) return 'none';
    return tVerdict === 'better' ? 'win' : 'loss';
  });

  protected readonly sgSelectedMetricId = signal<MetricId>(PERFORMANCE_METRICS[0].id);
  protected readonly cpSelectedTrend = computed(() =>
    this.cpTrends().find((oTrend) => oTrend.metric.id === this.sgSelectedMetricId())!,
  );

  // The oldest saved matches against the newest ones.
  protected readonly cpProgressSentence = computed(() => {
    const { trends, progress } = this.svLanguage.cpTexts();
    const aMatches = this.svFilters.cpFilteredMatchesWithoutRemakes();
    const nCount = this.svSettings.sgSettings().recentMatchCount;
    if (aMatches.length < nCount * 2) return trends.describeProgressMissing(nCount * 2);
    const { metric } = this.cpSelectedTrend();
    const oTrend = calculateMetricTrend(metric, splitFirstAndLast(aMatches, nCount));
    return progress.describeChange(
      nCount,
      this.svLabels.formatMetricValue(metric, oTrend.baselineAverage),
      this.svLabels.formatMetricValue(metric, oTrend.recentAverage),
      formatChangePercent(oTrend.changePercent, this.svLanguage.cpTexts()),
      progress[oTrend.verdict],
    );
  });
}
