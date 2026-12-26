import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { BackendApiService } from '../../Api_Connection/backend-api.service';
import { describeApiErrorForUser } from '../../Api_Connection/describe-api-error';
import { AppSettingsService } from '../../App_Settings/app-settings.service';
import type { RegionCluster } from '../../Api_Connection/region-clusters.config';
import type { TranslatableText } from '../../Language_Translation/texts/app-texts.model';
import { SavedPlayer } from '../../User_Managment/saved-player.model';
import { PlayedMatch } from '../played-match.model';
import { SavedMatchesService } from '../saved-matches.service';

export interface MatchUpdateStatus {
  puuid: string;
  isRunning: boolean;
  isAutomatic: boolean; // Nobody pressed the button
  isError: boolean;
  message: TranslatableText;
}

@Injectable({ providedIn: 'root' })
export class UpdateMatchesService {
  private readonly svApi = inject(BackendApiService);
  private readonly svMatches = inject(SavedMatchesService);
  private readonly svSettings = inject(AppSettingsService);

  private readonly sgStatus = signal<MatchUpdateStatus | null>(null);
  readonly sgUpdateStatus = this.sgStatus.asReadonly();
  private readonly mLastUpdateTimes = new Map<string, number>();

  // In milliseconds, or 0 for a player not updated since the app opened.
  getLastUpdateTime(tPuuid: string): number {
    return this.mLastUpdateTimes.get(tPuuid) ?? 0;
  }

  async downloadNewMatches(oPlayer: SavedPlayer, isAutomatic = false): Promise<void> {
    let tPuuid = oPlayer.puuid;
    const oPrevious = this.sgStatus();
    const isSamePlayer = oPrevious?.puuid === tPuuid;
    // Pressing the button during an automatic update shows that one instead of starting another.
    if (oPrevious?.isRunning && (isAutomatic || !isSamePlayer || !oPrevious.isAutomatic)) return;

    // An automatic update leaves the last message there, so the screen does not blink each time.
    const isKeepingMessage = isAutomatic && isSamePlayer;
    this.sgStatus.set({
      puuid: tPuuid,
      isRunning: true,
      isAutomatic,
      isError: isKeepingMessage && oPrevious.isError,
      message: isKeepingMessage ? oPrevious.message : ({ update }) => update.searchingNew,
    });
    if (oPrevious?.isRunning) return;

    try {
      const tRegion = oPlayer.region ?? this.svSettings.sgSettings().regionCluster;
      let aAllMatches: PlayedMatch[];
      try {
        aAllMatches = await this.svApi.requestPlayerMatches(tPuuid, tRegion);
      } catch (eRequest) {
        tPuuid = await this.findPuuidOfCurrentKey(oPlayer, tRegion, eRequest);
        aAllMatches = await this.svApi.requestPlayerMatches(tPuuid, tRegion);
      }
      const aNewMatches = this.svMatches.selectMatchesNotSaved(tPuuid, aAllMatches);
      if (aNewMatches.length > 0) this.svMatches.addMatchesToPlayer(tPuuid, aNewMatches);
      this.showResult(tPuuid, false, ({ update }) => update.describeSavedCount(aNewMatches.length));
    } catch (eDownload) {
      this.showResult(tPuuid, true, describeApiErrorForUser(eDownload));
    }
  }

  // Riot encrypts the puuid for each API key, so after changing the key it refuses the saved ones.
  // Then the player is searched again by name. Any other error is not solved this way.
  private async findPuuidOfCurrentKey(
    oPlayer: SavedPlayer,
    tRegion: RegionCluster,
    eRequest: unknown,
  ): Promise<string> {
    if (!(eRequest instanceof HttpErrorResponse && eRequest.status === 400)) throw eRequest;
    const { gameName, tagLine } = oPlayer;
    const { puuid } = await this.svApi.requestPlayerByRiotId(gameName, tagLine, tRegion);
    if (puuid === oPlayer.puuid) throw eRequest;

    this.svMatches.movePlayerToPuuid(oPlayer, puuid);
    this.sgStatus.update((oStatus) => oStatus && { ...oStatus, puuid });
    return puuid;
  }

  private showResult(tPuuid: string, isError: boolean, describeMessage: TranslatableText): void {
    this.mLastUpdateTimes.set(tPuuid, Date.now());
    this.sgStatus.set({
      puuid: tPuuid,
      isRunning: false,
      isAutomatic: false,
      isError,
      message: describeMessage,
    });
  }
}
