import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChampionPortraitComponent } from '../../Champion_Gallery/portrait/champion-portrait.component';
import { ChampionQuoteComponent } from '../../Champion_Gallery/quote/champion-quote.component';
import { ChampionSplashArtComponent } from '../../Champion_Gallery/splash_art/champion-splash-art.component';
import {
  PERFORMANCE_METRICS,
  calculateMetricValue,
} from '../../Performance_Trends/calculation/performance-metrics';
import { LanguageService } from '../../Language_Translation/language.service';
import { TranslatedLabelsService } from '../../Language_Translation/translated-labels.service';
import { formatMatchDuration } from '../summarize-matches';
import { isRemake } from '../played-match.model';
import { SavedMatchesService } from '../saved-matches.service';

@Component({
  selector: 'app-match-detail-page',
  imports: [
    RouterLink,
    ChampionPortraitComponent,
    ChampionQuoteComponent,
    ChampionSplashArtComponent,
  ],
  templateUrl: './match-detail-page.component.html',
  styleUrl: './match-detail-page.component.css',
})
export class MatchDetailPageComponent {
  private readonly svMatches = inject(SavedMatchesService);

  protected readonly svLanguage = inject(LanguageService);
  protected readonly svLabels = inject(TranslatedLabelsService);

  // Filled by the router from the URL: /matches/:matchId
  readonly sgMatchId = input.required<string>({ alias: 'matchId' });

  protected readonly cpMatch = computed(
    () =>
      this.svMatches
        .cpActivePlayerMatches()
        .find((oMatch) => oMatch.matchId === this.sgMatchId()) ?? null,
  );

  // Other matches of the same queue and position: comparing with the rest would be unfair.
  private readonly cpComparableMatches = computed(() => {
    const oMatch = this.cpMatch();
    if (!oMatch) return [];
    return this.svMatches
      .cpActivePlayerMatches()
      .filter(
        (oOther) =>
          oOther.matchId !== oMatch.matchId &&
          oOther.queueId === oMatch.queueId &&
          oOther.teamPosition === oMatch.teamPosition &&
          !isRemake(oOther),
      );
  });
  protected readonly cpComparableCount = computed(() => this.cpComparableMatches().length);

  protected readonly cpMetricComparisons = computed(() => {
    const oMatch = this.cpMatch();
    if (!oMatch) return [];
    const aComparableMatches = this.cpComparableMatches();
    return PERFORMANCE_METRICS.map((oMetric) => ({
      name: this.svLabels.getMetricName(oMetric),
      matchValue: this.svLabels.formatMetricValue(oMetric, calculateMetricValue(oMetric, [oMatch])),
      usualValue:
        aComparableMatches.length === 0
          ? '-'
          : this.svLabels.formatMetricValue(
              oMetric,
              calculateMetricValue(oMetric, aComparableMatches),
            ),
    }));
  });

  protected readonly cpMatchTotals = computed(() => {
    const oMatch = this.cpMatch();
    if (!oMatch) return [];
    const oDetailTexts = this.svLanguage.cpTexts().detail;
    return [
      {
        name: oDetailTexts.killsDeathsAssists,
        value: `${oMatch.kills} / ${oMatch.deaths} / ${oMatch.assists}`,
      },
      { name: oDetailTexts.creepScore, value: this.svLabels.formatNumber(oMatch.creepScore) },
      { name: oDetailTexts.gold, value: this.svLabels.formatNumber(oMatch.totalGold) },
      { name: oDetailTexts.damage, value: this.svLabels.formatNumber(oMatch.totalDamage) },
      { name: oDetailTexts.visionScore, value: this.svLabels.formatNumber(oMatch.visionPoints) },
      { name: oDetailTexts.wardsPlaced, value: this.svLabels.formatNumber(oMatch.wardsPlaced) },
      { name: oDetailTexts.wardsKilled, value: this.svLabels.formatNumber(oMatch.wardsKilled) },
      { name: oDetailTexts.itemsBought, value: this.svLabels.formatNumber(oMatch.itemsBought) },
    ];
  });

  protected readonly cpPortraitRing = computed(() => {
    const oMatch = this.cpMatch();
    if (!oMatch || isRemake(oMatch)) return 'none';
    return oMatch.isWin ? 'win' : 'loss';
  });

  protected readonly cpSubtitle = computed(() => {
    const oMatch = this.cpMatch();
    if (!oMatch) return '';
    return this.svLabels.joinDetails([
      this.svLabels.getQueueName(oMatch.queueId),
      this.svLabels.getPositionName(oMatch.teamPosition),
      formatMatchDuration(oMatch.durationSeconds),
      this.svLabels.formatDate(oMatch.startedAtMs),
    ]);
  });
}
