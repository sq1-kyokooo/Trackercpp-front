import { Injectable, computed, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../Browser_Storage/browser-storage.service';
import { buildPlayerMatchesKey } from '../Browser_Storage/storage-keys.config';
import { SavedPlayer } from '../User_Managment/saved-player.model';
import { SavedPlayersService } from '../User_Managment/saved-players.service';
import { PlayedMatch } from './played-match.model';

@Injectable({ providedIn: 'root' })
export class SavedMatchesService {
  private readonly svStorage = inject(BrowserStorageService);
  private readonly svPlayers = inject(SavedPlayersService);

  private readonly sgMatchesByPuuid = signal<Record<string, PlayedMatch[]>>(
    this.readMatchesOfEverySavedPlayer(),
  );

  // Newest first.
  readonly cpActivePlayerMatches = computed<PlayedMatch[]>(() => {
    const oActivePlayer = this.svPlayers.cpActivePlayer();
    return oActivePlayer ? this.getMatchesOfPlayer(oActivePlayer.puuid) : [];
  });

  getMatchesOfPlayer(tPuuid: string): PlayedMatch[] {
    return this.sgMatchesByPuuid()[tPuuid] ?? [];
  }

  // A finished match never changes, so the ones already saved are left as they are.
  selectMatchesNotSaved(tPuuid: string, aMatches: PlayedMatch[]): PlayedMatch[] {
    const aSavedIds = this.getMatchesOfPlayer(tPuuid).map((oMatch) => oMatch.matchId);
    const mSavedIds = new Set(aSavedIds);
    return aMatches.filter((oMatch) => !mSavedIds.has(oMatch.matchId));
  }

  addMatchesToPlayer(tPuuid: string, aNewMatches: PlayedMatch[]): void {
    const mMatchesById = new Map<string, PlayedMatch>();
    for (const oMatch of [...this.getMatchesOfPlayer(tPuuid), ...aNewMatches]) {
      mMatchesById.set(oMatch.matchId, oMatch);
    }
    const aSortedMatches = [...mMatchesById.values()].sort(
      (oFirst, oSecond) => oSecond.startedAtMs - oFirst.startedAtMs,
    );
    this.sgMatchesByPuuid.update((mMatches) => ({ ...mMatches, [tPuuid]: aSortedMatches }));
    this.svStorage.saveValue(buildPlayerMatchesKey(tPuuid), aSortedMatches);
  }

  // For a player whose puuid changed: their matches go with them.
  movePlayerToPuuid(oPlayer: SavedPlayer, tNewPuuid: string): void {
    const aMatches = this.getMatchesOfPlayer(oPlayer.puuid);
    this.svPlayers.replacePlayer(oPlayer.puuid, { ...oPlayer, puuid: tNewPuuid });
    this.addMatchesToPlayer(tNewPuuid, this.selectMatchesNotSaved(tNewPuuid, aMatches));
    this.deletePlayerAndMatches(oPlayer.puuid);
  }

  deletePlayerAndMatches(tPuuid: string): void {
    this.svPlayers.removePlayer(tPuuid);
    this.svStorage.deleteStoredValue(buildPlayerMatchesKey(tPuuid));
    this.sgMatchesByPuuid.update((mMatches) => {
      const { [tPuuid]: bDeletedMatches, ...mRemainingMatches } = mMatches;
      return mRemainingMatches;
    });
  }

  private readMatchesOfEverySavedPlayer(): Record<string, PlayedMatch[]> {
    const aEntries = this.svPlayers
      .sgSavedPlayers()
      .map((oPlayer) => [
        oPlayer.puuid,
        this.svStorage.readStoredValue<PlayedMatch[]>(buildPlayerMatchesKey(oPlayer.puuid), []),
      ]);
    return Object.fromEntries(aEntries);
  }
}
