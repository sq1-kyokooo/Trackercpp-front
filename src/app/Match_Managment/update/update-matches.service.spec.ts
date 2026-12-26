import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { BackendApiService } from '../../Api_Connection/backend-api.service';
import { EndpointNotDefinedError } from '../../Api_Connection/describe-api-error';
import { SPANISH_TEXTS } from '../../Language_Translation/texts/spanish-texts';
import { SavedPlayer } from '../../User_Managment/saved-player.model';
import { SavedPlayersService } from '../../User_Managment/saved-players.service';
import { createSampleMatches } from '../sample_data/create-sample-matches';
import { SavedMatchesService } from '../saved-matches.service';
import { UpdateMatchesService } from './update-matches.service';

const oPlayer: SavedPlayer = { puuid: 'p1', gameName: 'Test', tagLine: 'LAS', isSample: false };
const aMatches = createSampleMatches(0).slice(0, 3);

describe('UpdateMatchesService', () => {
  const oApi = { requestPlayerMatches: vi.fn(), requestPlayerByRiotId: vi.fn() };

  beforeEach(() => {
    localStorage.clear();
    oApi.requestPlayerByRiotId.mockReset();
    oApi.requestPlayerMatches.mockReset().mockResolvedValue(aMatches);
    TestBed.configureTestingModule({ providers: [{ provide: BackendApiService, useValue: oApi }] });
    TestBed.inject(SavedPlayersService).savePlayerAndMakeActive(oPlayer);
  });

  it('stores the matches, and later only counts the new ones', async () => {
    oApi.requestPlayerMatches.mockResolvedValueOnce(aMatches.slice(1));
    const svUpdate = TestBed.inject(UpdateMatchesService);
    const readMessage = () => svUpdate.sgUpdateStatus()!.message(SPANISH_TEXTS);
    await svUpdate.downloadNewMatches(oPlayer);
    expect(readMessage()).toBe('Se guardaron 2 partidas nuevas.');

    await svUpdate.downloadNewMatches(oPlayer);
    expect(readMessage()).toBe('Se guardó 1 partida nueva.');
    expect(TestBed.inject(SavedMatchesService).cpActivePlayerMatches()).toEqual(aMatches);
    expect(JSON.parse(localStorage.getItem('loltracker.matches.p1')!)).toHaveLength(3);

    await svUpdate.downloadNewMatches(oPlayer);
    expect(readMessage()).toBe('No hay partidas nuevas.');
  });

  it('keeps the saved matches when an update fails', async () => {
    const svUpdate = TestBed.inject(UpdateMatchesService);
    await svUpdate.downloadNewMatches(oPlayer);
    oApi.requestPlayerMatches.mockRejectedValueOnce(
      new HttpErrorResponse({ status: 429, error: { error: 'limit' } }),
    );
    await svUpdate.downloadNewMatches(oPlayer);
    expect(TestBed.inject(SavedMatchesService).getMatchesOfPlayer('p1')).toHaveLength(3);
    expect(svUpdate.sgUpdateStatus()).toMatchObject({ isRunning: false, isError: true });
    expect(svUpdate.sgUpdateStatus()!.message(SPANISH_TEXTS)).toContain('límite de peticiones');
  });

  it('asks in the region where the player was found, not in the one chosen now', async () => {
    const svUpdate = TestBed.inject(UpdateMatchesService);
    const oEuropeanPlayer: SavedPlayer = { ...oPlayer, region: 'europe' };
    await svUpdate.downloadNewMatches(oEuropeanPlayer);
    expect(oApi.requestPlayerMatches).toHaveBeenLastCalledWith('p1', 'europe');

    await svUpdate.downloadNewMatches(oPlayer);
    expect(oApi.requestPlayerMatches).toHaveBeenLastCalledWith('p1', 'americas');
  });

  it('does not search the player again when the update works or fails for another reason', async () => {
    const svUpdate = TestBed.inject(UpdateMatchesService);
    await svUpdate.downloadNewMatches(oPlayer);
    for (const status of [401, 429, 500, 502]) {
      oApi.requestPlayerMatches.mockRejectedValueOnce(new HttpErrorResponse({ status, error: {} }));
      await svUpdate.downloadNewMatches(oPlayer);
      expect(svUpdate.sgUpdateStatus()!.isError).toBe(true);
    }
    expect(oApi.requestPlayerByRiotId).not.toHaveBeenCalled();
    expect(oApi.requestPlayerMatches).toHaveBeenCalledTimes(5);
  });

  describe('with a puuid of another API key', () => {
    const eRefused = new HttpErrorResponse({ status: 400, error: { error: 'Unknown error' } });
    const svPlayers = () => TestBed.inject(SavedPlayersService);
    const countMatches = (tPuuid: string) =>
      TestBed.inject(SavedMatchesService).getMatchesOfPlayer(tPuuid).length;

    it('finds the new one by name, moves the matches to it and tries once more', async () => {
      const svUpdate = TestBed.inject(UpdateMatchesService);
      TestBed.inject(SavedMatchesService).addMatchesToPlayer('p1', aMatches.slice(1));
      oApi.requestPlayerMatches.mockRejectedValueOnce(eRefused);
      oApi.requestPlayerByRiotId.mockResolvedValue({ ...oPlayer, puuid: 'new' });
      await svUpdate.downloadNewMatches(oPlayer);

      expect(oApi.requestPlayerByRiotId).toHaveBeenCalledWith('Test', 'LAS', 'americas');
      expect(svPlayers().sgSavedPlayers()).toEqual([{ ...oPlayer, puuid: 'new' }]);
      expect(svPlayers().cpActivePlayer()!.puuid).toBe('new');
      expect([countMatches('p1'), countMatches('new')]).toEqual([0, 3]);
      expect(localStorage.getItem('loltracker.matches.p1')).toBeNull();
      expect(svUpdate.sgUpdateStatus()).toMatchObject({ puuid: 'new', isError: false });
      expect(svUpdate.sgUpdateStatus()!.message(SPANISH_TEXTS)).toBe('Se guardó 1 partida nueva.');

      // The old one is still on the backend's disk, and must not come back.
      svPlayers().restorePlayers([oPlayer], 'p1');
      expect(svPlayers().sgSavedPlayers()).toHaveLength(1);
    });

    it('joins both when the new one was already saved, without changing who is active', async () => {
      const oNewPlayer = { ...oPlayer, puuid: 'new' };
      svPlayers().savePlayerAndMakeActive(oNewPlayer);
      svPlayers().savePlayerAndMakeActive({ ...oPlayer, puuid: 'other' });
      TestBed.inject(SavedMatchesService).addMatchesToPlayer('p1', aMatches.slice(0, 1));
      TestBed.inject(SavedMatchesService).addMatchesToPlayer('new', aMatches.slice(1, 2));
      oApi.requestPlayerMatches.mockRejectedValueOnce(eRefused).mockResolvedValueOnce([]);
      oApi.requestPlayerByRiotId.mockResolvedValue(oNewPlayer);
      await TestBed.inject(UpdateMatchesService).downloadNewMatches(oPlayer);
      expect(
        svPlayers()
          .sgSavedPlayers()
          .map(({ puuid }) => puuid),
      ).toEqual(['new', 'other']);
      expect(svPlayers().cpActivePlayer()!.puuid).toBe('other');
      expect(countMatches('new')).toBe(2);
    });

    it('stops at the error if the name gives the same puuid, or if it is refused again', async () => {
      const svUpdate = TestBed.inject(UpdateMatchesService);
      oApi.requestPlayerMatches.mockRejectedValue(eRefused);
      oApi.requestPlayerByRiotId.mockResolvedValueOnce(oPlayer);
      await svUpdate.downloadNewMatches(oPlayer);
      expect(oApi.requestPlayerMatches).toHaveBeenCalledTimes(1);

      oApi.requestPlayerByRiotId.mockResolvedValueOnce({ ...oPlayer, puuid: 'new' });
      await svUpdate.downloadNewMatches(oPlayer);
      expect(oApi.requestPlayerMatches).toHaveBeenCalledTimes(3);
      expect(svUpdate.sgUpdateStatus()).toMatchObject({ isRunning: false, isError: true });
    });
  });

  it('explains that the endpoint does not exist yet', async () => {
    oApi.requestPlayerMatches.mockRejectedValue(new EndpointNotDefinedError());
    const svUpdate = TestBed.inject(UpdateMatchesService);
    await svUpdate.downloadNewMatches(oPlayer);
    expect(svUpdate.sgUpdateStatus()!.message(SPANISH_TEXTS)).toContain('api-endpoints.config.ts');
  });
});
