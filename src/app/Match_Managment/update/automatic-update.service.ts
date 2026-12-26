import { Injectable, effect, inject } from '@angular/core';
import { AppSettingsService } from '../../App_Settings/app-settings.service';
import { SavedPlayersService } from '../../User_Managment/saved-players.service';
import { LocalDataService } from '../../Local_Data/local-data.service';
import { MANUAL_UPDATE } from './update-interval.config';
import { UpdateMatchesService } from './update-matches.service';

// Updates the active player every so many seconds while the app is open. The time counts from their
// last update, automatic or not, so a player not updated yet since the app opened goes right away.
@Injectable({ providedIn: 'root' })
export class AutomaticUpdateService {
  private readonly svLocalData = inject(LocalDataService);
  private readonly svPlayers = inject(SavedPlayersService);
  private readonly svSettings = inject(AppSettingsService);
  private readonly svUpdate = inject(UpdateMatchesService);

  constructor() {
    // Runs again when an update ends, which is what schedules the next one.
    effect((onCleanup) => {
      if (!this.svLocalData.sgHasFinished()) return; // What is on disk goes first
      const nIntervalSeconds = this.svSettings.sgSettings().updateIntervalSeconds;
      const oPlayer = this.svPlayers.cpActivePlayer();
      const isUpdating = this.svUpdate.sgUpdateStatus()?.isRunning;
      if (nIntervalSeconds === MANUAL_UPDATE || !oPlayer || oPlayer.isSample || isUpdating) return;

      const nLastUpdateTime = this.svUpdate.getLastUpdateTime(oPlayer.puuid);
      const nNextUpdateTime = nLastUpdateTime + nIntervalSeconds * 1000;
      const nTimer = setTimeout(
        () => this.svUpdate.downloadNewMatches(oPlayer, true),
        Math.max(0, nNextUpdateTime - Date.now()),
      );
      onCleanup(() => clearTimeout(nTimer));
    });
  }
}
