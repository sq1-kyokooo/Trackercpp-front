import { Injectable, inject } from '@angular/core';
import { SavedPlayersService } from '../../User_Managment/saved-players.service';
import { SavedMatchesService } from '../saved-matches.service';
import { SAMPLE_PLAYER, createSampleMatches } from './create-sample-matches';

@Injectable({ providedIn: 'root' })
export class SampleDataService {
  private readonly svPlayers = inject(SavedPlayersService);
  private readonly svMatches = inject(SavedMatchesService);

  loadSamplePlayer(): void {
    this.svMatches.deletePlayerAndMatches(SAMPLE_PLAYER.puuid);
    this.svPlayers.savePlayerAndMakeActive(SAMPLE_PLAYER);
    this.svMatches.addMatchesToPlayer(SAMPLE_PLAYER.puuid, createSampleMatches(Date.now()));
  }
}
