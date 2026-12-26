import { Injectable, inject } from '@angular/core';
import { LanguageService } from '../../Language_Translation/language.service';
import { TranslatedLabelsService } from '../../Language_Translation/translated-labels.service';
import {
  PERFORMANCE_METRICS,
  calculateMetricValue,
} from '../../Performance_Trends/calculation/performance-metrics';
import { SavedPlayer } from '../../User_Managment/saved-player.model';
import { PlayedMatch, isRemake } from '../played-match.model';
import { SavedMatchesService } from '../saved-matches.service';
import type { ExcelCell, ExcelSheet } from './create-excel-file';

interface ExportedColumn {
  header: string;
  meaning: string; // For the guide: whoever reads the file, a person or an AI, does not know the app
  width: number;
  readValue: (oMatch: PlayedMatch) => ExcelCell;
}

const EXCEL_MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

// Exports the matches of one player to an .xlsx, in the current language.
@Injectable({ providedIn: 'root' })
export class ExportMatchesService {
  private readonly svLanguage = inject(LanguageService);
  private readonly svLabels = inject(TranslatedLabelsService);
  private readonly svMatches = inject(SavedMatchesService);

  async downloadExcelFile(oPlayer: SavedPlayer): Promise<void> {
    const { createExcelFile } = await import('./create-excel-file'); // Loaded only when used
    const oFile = new Blob([createExcelFile(this.buildSheets(oPlayer))], { type: EXCEL_MIME_TYPE });
    const tFileUrl = URL.createObjectURL(oFile);
    const elLink = document.createElement('a');
    elLink.href = tFileUrl;
    elLink.download = buildFileName(this.svLabels.getPlayerName(oPlayer), new Date());
    elLink.click();
    setTimeout(() => URL.revokeObjectURL(tFileUrl), 60_000);
  }

  // The matches go first: many tools read only the first sheet.
  buildSheets(oPlayer: SavedPlayer): ExcelSheet[] {
    const oTexts = this.svLanguage.cpTexts().matchExport;
    const aMatches = this.svMatches.getMatchesOfPlayer(oPlayer.puuid);
    const aColumns = this.listColumns();
    return [
      {
        name: oTexts.matchesSheet,
        columnWidths: aColumns.map(({ width }) => width),
        rows: [
          aColumns.map(({ header }) => header),
          ...aMatches.map((oMatch) => aColumns.map(({ readValue }) => readValue(oMatch))),
        ],
      },
      {
        name: oTexts.guideSheet,
        columnWidths: [28, 110],
        rows: [
          [oTexts.guideTopic, oTexts.guideMeaning],
          [oTexts.player, this.svLabels.getPlayerName(oPlayer)],
          [oTexts.matchesSheet, oTexts.describeRows(aMatches.length)],
          ...aColumns.map(({ header, meaning }) => [header, meaning]),
        ],
      },
    ];
  }

  private listColumns(): ExportedColumn[] {
    const { matchExport, charts, filters, detail } = this.svLanguage.cpTexts();
    const { meanings } = matchExport;
    const buildColumn = (
      header: string,
      meaning: string,
      width: number,
      readValue: ExportedColumn['readValue'],
    ): ExportedColumn => ({ header, meaning, width, readValue });

    return [
      buildColumn(matchExport.matchId, meanings.matchId, 18, (oMatch) => oMatch.matchId),
      buildColumn(charts.date, meanings.date, 17, (oMatch) => new Date(oMatch.startedAtMs)),
      buildColumn(charts.result, meanings.result, 11, (oMatch) =>
        this.svLabels.describeResult(oMatch),
      ),
      buildColumn(charts.champion, meanings.champion, 16, (oMatch) =>
        this.svLabels.getChampionName(oMatch),
      ),
      buildColumn(filters.position, meanings.position, 13, (oMatch) =>
        this.svLabels.getPositionName(oMatch.teamPosition),
      ),
      buildColumn(filters.queue, meanings.queue, 24, (oMatch) =>
        this.svLabels.getQueueName(oMatch.queueId),
      ),
      buildColumn(matchExport.duration, meanings.duration, 15, (oMatch) =>
        roundToTwoDecimals(oMatch.durationSeconds / 60),
      ),
      buildColumn(matchExport.kills, meanings.kills, 12, (oMatch) => oMatch.kills),
      buildColumn(matchExport.deaths, meanings.deaths, 12, (oMatch) => oMatch.deaths),
      buildColumn(matchExport.assists, meanings.assists, 12, (oMatch) => oMatch.assists),
      buildColumn(detail.creepScore, meanings.creepScore, 8, (oMatch) => oMatch.creepScore),
      buildColumn(detail.gold, meanings.gold, 10, (oMatch) => oMatch.totalGold),
      buildColumn(detail.damage, meanings.damage, 10, (oMatch) => oMatch.totalDamage),
      buildColumn(detail.visionScore, meanings.visionScore, 22, (oMatch) => oMatch.visionPoints),
      buildColumn(detail.wardsPlaced, meanings.wardsPlaced, 22, (oMatch) => oMatch.wardsPlaced),
      buildColumn(detail.wardsKilled, meanings.wardsKilled, 22, (oMatch) => oMatch.wardsKilled),
      buildColumn(detail.itemsBought, meanings.itemsBought, 20, (oMatch) => oMatch.itemsBought),
      // Empty in remakes: averages made from the file would come out distorted.
      ...PERFORMANCE_METRICS.map((oMetric) =>
        buildColumn(this.svLabels.getMetricName(oMetric), meanings[oMetric.id], 20, (oMatch) =>
          isRemake(oMatch) ? null : roundToTwoDecimals(calculateMetricValue(oMetric, [oMatch])),
        ),
      ),
    ];
  }
}

function roundToTwoDecimals(nValue: number): number {
  return Math.round(nValue * 100) / 100;
}

// "Miku#LAS" -> "lol-traker-Miku-LAS-2026-12-24.xlsx"
export function buildFileName(tPlayerName: string, oDate: Date): string {
  const tSafeName = tPlayerName.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  const tDay = [oDate.getFullYear(), oDate.getMonth() + 1, oDate.getDate()]
    .map((nPart) => String(nPart).padStart(2, '0'))
    .join('-');
  return `lol-traker-${tSafeName}-${tDay}.xlsx`;
}
