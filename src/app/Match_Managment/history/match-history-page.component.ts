import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  PERFORMANCE_METRICS,
  calculateMetricValue,
} from '../../Performance_Trends/calculation/performance-metrics';
import { calculateWinPercent } from '../../Performance_Trends/calculation/calculate-trends';
import {
  ChampionPortraitComponent,
  PortraitRing,
} from '../../Champion_Gallery/portrait/champion-portrait.component';
import { ExportMatchesButtonComponent } from '../export/export-matches-button.component';
import { MatchFilterBarComponent } from '../filters/match-filter-bar.component';
import { MatchFiltersService } from '../filters/match-filters.service';
import { LanguageService } from '../../Language_Translation/language.service';
import { TranslatedLabelsService } from '../../Language_Translation/translated-labels.service';
import { formatMatchDuration } from '../summarize-matches';
import { PlayedMatch, isRemake } from '../played-match.model';
import { SavedMatchesService } from '../saved-matches.service';
import { UpdateMatchesButtonComponent } from '../update/update-matches-button.component';

const MATCHES_PER_PAGE = 20;

@Component({
  selector: 'app-match-history-page',
  imports: [
    ChampionPortraitComponent,
    RouterLink,
    ExportMatchesButtonComponent,
    MatchFilterBarComponent,
    UpdateMatchesButtonComponent,
  ],
  templateUrl: './match-history-page.component.html',
  styleUrl: './match-history-page.component.css',
})
export class MatchHistoryPageComponent {
  protected readonly svMatches = inject(SavedMatchesService);
  protected readonly svFilters = inject(MatchFiltersService);

  private readonly sgVisibleCount = signal(MATCHES_PER_PAGE);
  protected readonly cpVisibleMatches = computed(() =>
    this.svFilters.cpFilteredMatches().slice(0, this.sgVisibleCount()),
  );
  protected readonly cpHiddenCount = computed(
    () => this.svFilters.cpFilteredMatches().length - this.cpVisibleMatches().length,
  );
  protected readonly cpRecord = computed(() => {
    const aMatches = this.svFilters.cpFilteredMatchesWithoutRemakes();
    const nWins = aMatches.filter((oMatch) => oMatch.isWin).length;
    const nWinPercent = Math.round(calculateWinPercent(aMatches));
    return { wins: nWins, losses: aMatches.length - nWins, winPercent: nWinPercent };
  });

  protected readonly svLanguage = inject(LanguageService);
  protected readonly svLabels = inject(TranslatedLabelsService);
  protected readonly formatMatchDuration = formatMatchDuration;

  protected getResultRing(oMatch: PlayedMatch): PortraitRing {
    if (isRemake(oMatch)) return 'none';
    return oMatch.isWin ? 'win' : 'loss';
  }

  protected formatCreepScorePerMinute(oMatch: PlayedMatch): string {
    const oMetric = PERFORMANCE_METRICS.find(({ id }) => id === 'creepScorePerMinute')!;
    return this.svLabels.formatNumber(calculateMetricValue(oMetric, [oMatch]), 1, 1);
  }

  protected showMoreMatches(): void {
    this.sgVisibleCount.update((nCount) => nCount + MATCHES_PER_PAGE);
  }
}
