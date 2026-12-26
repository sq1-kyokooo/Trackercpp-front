import { Injectable, computed, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../Browser_Storage/browser-storage.service';
import { STORAGE_KEYS } from '../Browser_Storage/storage-keys.config';
import { SavedPlayer } from './saved-player.model';

@Injectable({ providedIn: 'root' })
export class SavedPlayersService {
  private readonly svStorage = inject(BrowserStorageService);

  private readonly sgPlayers = signal<SavedPlayer[]>(
    this.svStorage.readStoredValue<SavedPlayer[]>(STORAGE_KEYS.savedPlayers, []),
  );
  private readonly sgActivePuuid = signal<string | null>(
    this.svStorage.readStoredValue<string | null>(STORAGE_KEYS.activePlayerPuuid, null),
  );

  // The backend keeps the players removed here, so they must not come back when the app opens.
  private readonly mRemovedPuuids = new Set(
    this.svStorage.readStoredValue<string[]>(STORAGE_KEYS.removedPlayers, []),
  );

  readonly sgSavedPlayers = this.sgPlayers.asReadonly();
  readonly cpActivePlayer = computed<SavedPlayer | null>(() => {
    const aPlayers = this.sgPlayers();
    return (
      aPlayers.find((oPlayer) => oPlayer.puuid === this.sgActivePuuid()) ?? aPlayers[0] ?? null
    );
  });

  // Adds the players that this browser lacks. The active one only changes if there was none.
  restorePlayers(aPlayers: SavedPlayer[], tLastPuuid: string | null): void {
    const mKnownPuuids = new Set(this.sgPlayers().map(({ puuid }) => puuid));
    const aMissingPlayers = aPlayers.filter(
      ({ puuid }) => !mKnownPuuids.has(puuid) && !this.mRemovedPuuids.has(puuid),
    );
    if (aMissingPlayers.length === 0) return;

    const isAnyoneActive = this.cpActivePlayer() !== null;
    this.sgPlayers.update((aSavedPlayers) => [...aSavedPlayers, ...aMissingPlayers]);
    this.svStorage.saveValue(STORAGE_KEYS.savedPlayers, this.sgPlayers());
    if (!isAnyoneActive && tLastPuuid !== null) this.makePlayerActive(tLastPuuid);
  }

  savePlayerAndMakeActive(oNewPlayer: SavedPlayer): void {
    if (this.mRemovedPuuids.delete(oNewPlayer.puuid)) this.saveRemovedPuuids();
    const isAlreadySaved = this.sgPlayers().some((oPlayer) => oPlayer.puuid === oNewPlayer.puuid);
    this.sgPlayers.update((aPlayers) =>
      isAlreadySaved
        ? aPlayers.map((oPlayer) => (oPlayer.puuid === oNewPlayer.puuid ? oNewPlayer : oPlayer))
        : [...aPlayers, oNewPlayer],
    );
    this.svStorage.saveValue(STORAGE_KEYS.savedPlayers, this.sgPlayers());
    this.makePlayerActive(oNewPlayer.puuid);
  }

  // The same person, now with another puuid. Keeps their place, unless the new one was already here.
  replacePlayer(tOldPuuid: string, oNewPlayer: SavedPlayer): void {
    const isActive = this.cpActivePlayer()?.puuid === tOldPuuid;
    const isAlreadySaved = this.sgPlayers().some(({ puuid }) => puuid === oNewPlayer.puuid);
    if (!isAlreadySaved) {
      this.sgPlayers.update((aPlayers) =>
        aPlayers.map((oPlayer) => (oPlayer.puuid === tOldPuuid ? oNewPlayer : oPlayer)),
      );
    }
    this.mRemovedPuuids.delete(oNewPlayer.puuid);
    this.removePlayer(tOldPuuid);
    if (isActive) this.makePlayerActive(oNewPlayer.puuid);
  }

  makePlayerActive(tPuuid: string): void {
    this.sgActivePuuid.set(tPuuid);
    this.svStorage.saveValue(STORAGE_KEYS.activePlayerPuuid, tPuuid);
  }

  removeEveryPlayer(): void {
    this.sgPlayers().forEach(({ puuid }) => this.removePlayer(puuid));
  }

  removePlayer(tPuuid: string): void {
    this.mRemovedPuuids.add(tPuuid);
    this.saveRemovedPuuids();
    this.sgPlayers.update((aPlayers) => aPlayers.filter((oPlayer) => oPlayer.puuid !== tPuuid));
    this.svStorage.saveValue(STORAGE_KEYS.savedPlayers, this.sgPlayers());
  }

  private saveRemovedPuuids(): void {
    this.svStorage.saveValue(STORAGE_KEYS.removedPlayers, [...this.mRemovedPuuids]);
  }
}
