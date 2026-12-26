import { Component, computed, inject, output, signal } from '@angular/core';
import { BackendApiService } from '../../Api_Connection/backend-api.service';
import { describeApiErrorForUser } from '../../Api_Connection/describe-api-error';
import { AppSettingsService } from '../../App_Settings/app-settings.service';
import { LanguageService } from '../../Language_Translation/language.service';
import type { TranslatableText } from '../../Language_Translation/texts/app-texts.model';
import { LocalDataService } from '../../Local_Data/local-data.service';
import { RenewKeyLinkComponent } from '../../Riot_Api_Key/renew-key-link.component';
import { SavedPlayer } from '../saved-player.model';
import { SavedPlayersService } from '../saved-players.service';
import { parseRiotId } from './parse-riot-id';

@Component({
  selector: 'app-player-search-form',
  imports: [RenewKeyLinkComponent],
  templateUrl: './player-search-form.component.html',
  styleUrl: './player-search-form.component.css',
})
export class PlayerSearchFormComponent {
  private readonly svApi = inject(BackendApiService);
  private readonly svLocalData = inject(LocalDataService);
  private readonly svPlayers = inject(SavedPlayersService);
  private readonly svSettings = inject(AppSettingsService);

  protected readonly svLanguage = inject(LanguageService);
  readonly evPlayerSaved = output<SavedPlayer>({ alias: 'playerSaved' });
  protected readonly sgIsSearching = signal(false);
  protected readonly sgErrorMessage = signal<TranslatableText | null>(null);
  // Without players, it also says why those on disk could not be read, if they could not.
  protected readonly cpVisibleError = computed(() => {
    if (this.sgErrorMessage() !== null) return this.sgErrorMessage();
    return this.svPlayers.sgSavedPlayers().length === 0 ? this.svLocalData.sgPlayersError() : null;
  });

  protected async searchAndSavePlayer(evSubmit: Event, tTypedRiotId: string): Promise<void> {
    evSubmit.preventDefault();
    const oRiotId = parseRiotId(tTypedRiotId);
    if (oRiotId === null) {
      this.sgErrorMessage.set(({ playerSearch }) => playerSearch.invalidRiotId);
      return;
    }

    this.sgErrorMessage.set(null);
    this.sgIsSearching.set(true);
    try {
      const oPlayer = await this.svApi.requestPlayerByRiotId(
        oRiotId.gameName,
        oRiotId.tagLine,
        this.svSettings.sgSettings().regionCluster,
      );
      this.svPlayers.savePlayerAndMakeActive(oPlayer);
      this.evPlayerSaved.emit(oPlayer);
    } catch (eSearch) {
      this.sgErrorMessage.set(describeApiErrorForUser(eSearch));
    } finally {
      this.sgIsSearching.set(false);
    }
  }
}
