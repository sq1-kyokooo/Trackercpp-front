import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { BackendApiService } from '../Api_Connection/backend-api.service';
import { convertLocalMatchesOfPlayer } from '../Api_Connection/convert-backend-response';
import { describeApiErrorForUser } from '../Api_Connection/describe-api-error';
import type { TranslatableText } from '../Language_Translation/texts/app-texts.model';
import { SavedMatchesService } from '../Match_Managment/saved-matches.service';
import { SavedPlayersService } from '../User_Managment/saved-players.service';

const LONGEST_WAIT_TO_SHOW_APP = 1000;

// What the backend already has on disk, the first thing the app asks for. The browser keeps a
// separate storage for each port, so if the app opens in another one, this brings back its data.
@Injectable({ providedIn: 'root' })
export class LocalDataService {
  private readonly svApi = inject(BackendApiService);
  private readonly svMatches = inject(SavedMatchesService);
  private readonly svPlayers = inject(SavedPlayersService);

  private readonly sgMatchesResponse = signal<unknown>({});
  private readonly sgIsFinished = signal(false);
  readonly sgHasFinished = this.sgIsFinished.asReadonly();
  private readonly sgErrorOfMatches = signal<TranslatableText | null>(null);
  readonly sgMatchesError = this.sgErrorOfMatches.asReadonly();
  private readonly sgErrorOfPlayers = signal<TranslatableText | null>(null);
  readonly sgPlayersError = this.sgErrorOfPlayers.asReadonly();

  constructor() {
    // The matches come with the puuid of their player but not the name, so those of a player not
    // known yet wait here until they are found.
    effect(() => {
      const oResponse = this.sgMatchesResponse();
      const aPlayers = this.svPlayers.sgSavedPlayers().filter((oPlayer) => !oPlayer.isSample);
      untracked(() => aPlayers.forEach(({ puuid }) => this.saveMatchesOf(puuid, oResponse)));
    });
  }

  // The app waits for the answers, so it does not open saying that there is nothing. But not for
  // long: with a slow backend it opens with what the browser has.
  async loadBeforeShowingApp(): Promise<void> {
    const pLoaded = Promise.all([this.loadMatches(), this.loadPlayers()]).then(() =>
      this.sgIsFinished.set(true),
    );
    const pLongestWait = new Promise<void>((resolve) =>
      setTimeout(resolve, LONGEST_WAIT_TO_SHOW_APP),
    );
    await Promise.race([pLoaded, pLongestWait]);
  }

  private async loadMatches(): Promise<void> {
    try {
      this.sgMatchesResponse.set(await this.svApi.requestLocalMatches());
    } catch (eRequest) {
      this.sgErrorOfMatches.set(describeUnlessMissing(eRequest));
    }
  }

  private async loadPlayers(): Promise<void> {
    try {
      const { players, lastPuuid } = await this.svApi.requestLocalPlayers();
      this.svPlayers.restorePlayers(players, lastPuuid);
    } catch (eRequest) {
      this.sgErrorOfPlayers.set(describeUnlessMissing(eRequest));
    }
  }

  private saveMatchesOf(tPuuid: string, oResponse: unknown): void {
    try {
      const aLocalMatches = convertLocalMatchesOfPlayer(oResponse, tPuuid);
      const aNewMatches = this.svMatches.selectMatchesNotSaved(tPuuid, aLocalMatches);
      if (aNewMatches.length > 0) this.svMatches.addMatchesToPlayer(tPuuid, aNewMatches);
    } catch (eConversion) {
      this.sgErrorOfMatches.set(describeApiErrorForUser(eConversion));
    }
  }
}

// 404: a backend without that endpoint. The player can still search and update by hand.
function describeUnlessMissing(eRequest: unknown): TranslatableText | null {
  const isMissing = eRequest instanceof HttpErrorResponse && eRequest.status === 404;
  return isMissing ? null : describeApiErrorForUser(eRequest);
}
