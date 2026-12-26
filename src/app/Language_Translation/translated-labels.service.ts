import { Injectable, inject } from '@angular/core';
import { findChampion } from '../Champion_Gallery/find-champion';
import { PlayedMatch, isRemake } from '../Match_Managment/played-match.model';
import { PerformanceMetric } from '../Performance_Trends/calculation/performance-metrics';
import { SavedPlayer, formatRiotId } from '../User_Managment/saved-player.model';
import { LanguageService } from './language.service';

// Names, dates and numbers written in the current language.
@Injectable({ providedIn: 'root' })
export class TranslatedLabelsService {
  private readonly svLanguage = inject(LanguageService);

  getQueueName(nQueueId: number): string {
    const oTexts = this.svLanguage.cpTexts();
    return oTexts.queues[nQueueId] ?? oTexts.nameUnknownQueue(nQueueId);
  }

  getPositionName(tTeamPosition: string): string {
    const oTexts = this.svLanguage.cpTexts();
    return oTexts.positions[tTeamPosition] ?? oTexts.unknownPosition;
  }

  getChampionName(oMatch: PlayedMatch): string {
    const oChampion = findChampion(oMatch.championName);
    return (
      oChampion?.names[this.svLanguage.cpLanguage()] ??
      oMatch.championName ??
      this.svLanguage.cpTexts().common.unknownChampion
    );
  }

  getPlayerName(oPlayer: SavedPlayer): string {
    return oPlayer.isSample
      ? this.svLanguage.cpTexts().common.samplePlayerName
      : formatRiotId(oPlayer);
  }

  getMetricName(oMetric: PerformanceMetric): string {
    return this.svLanguage.cpTexts().metrics[oMetric.id].name;
  }

  describeResult(oMatch: PlayedMatch): string {
    const { win, loss, remake } = this.svLanguage.cpTexts().common;
    if (isRemake(oMatch)) return remake;
    return oMatch.isWin ? win : loss;
  }

  describeResultWithChampion(oMatch: PlayedMatch): string {
    return this.svLanguage
      .cpTexts()
      .common.describeResultWithChampion(this.describeResult(oMatch), this.getChampionName(oMatch));
  }

  joinDetails(aDetails: string[]): string {
    return aDetails.join(this.svLanguage.cpTexts().detailSeparator);
  }

  formatDate(nTimestampMs: number): string {
    return new Intl.DateTimeFormat(this.svLanguage.cpTexts().localeCode, {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(nTimestampMs));
  }

  formatNumber(nValue: number, nMaximumDecimals = 0, nMinimumDecimals = 0): string {
    return nValue.toLocaleString(this.svLanguage.cpTexts().localeCode, {
      minimumFractionDigits: nMinimumDecimals,
      maximumFractionDigits: nMaximumDecimals,
      useGrouping: true,
    });
  }

  formatMetricValue(oMetric: PerformanceMetric, nValue: number): string {
    return this.formatNumber(nValue, oMetric.decimals, oMetric.decimals);
  }

  // One decimal more, for explanations: the reader must be able to repeat the calculation.
  formatPreciseValue(oMetric: PerformanceMetric, nValue: number): string {
    return this.formatNumber(nValue, oMetric.decimals + 1, oMetric.decimals + 1);
  }

  // "+0.65", "-0.65" and "0.00", never "-0.00".
  formatPreciseChange(oMetric: PerformanceMetric, nValue: number): string {
    const tValue = this.formatPreciseValue(oMetric, Math.abs(nValue));
    if (Number(Math.abs(nValue).toFixed(oMetric.decimals + 1)) === 0) return tValue;
    return `${nValue > 0 ? '+' : '-'}${tValue}`;
  }
}
