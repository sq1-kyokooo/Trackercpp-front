import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { BackendApiService } from '../Api_Connection/backend-api.service';
import { AppSettingsService } from '../App_Settings/app-settings.service';
import { SPANISH_TEXTS } from '../Language_Translation/texts/spanish-texts';
import { SavedPlayer } from '../User_Managment/saved-player.model';
import { SavedPlayersService } from '../User_Managment/saved-players.service';
import { LocalDataService } from './local-data.service';
import { SavedMatchesService } from '../Match_Managment/saved-matches.service';
import { AutomaticUpdateService } from '../Match_Managment/update/automatic-update.service';

const oPlayer: SavedPlayer = { puuid: 'p1', gameName: 'Test', tagLine: 'LAS', isSample: false };

function createBackendMatch(matchId: string, gameStartTimeStamp: number) {
  const oNumbers = { kills: 1, deaths: 2, assists: 3, itemsBuyed: 4, visionPoints: 5, cs: 6 };
  const oMoreNumbers = { wardsPlaced: 7, wardsKilled: 8, totalDamage: 9, queueId: 420 };
  const oTimes = { totalGold: 10, secondsTimeMatch: 11, gameStartTimeStamp, gameEndTimeStamp: 12 };
  return { matchId, win: true, teamPosition: 'MIDDLE', ...oNumbers, ...oMoreNumbers, ...oTimes };
}

const oFile = {
  p1: { LA2_1: createBackendMatch('LA2_1', 1), LA2_2: createBackendMatch('LA2_2', 2) },
  p2: { LA2_3: createBackendMatch('LA2_3', 3) },
};

describe('local data', () => {
  const oApi = {
    requestLocalMatches: vi.fn(),
    requestLocalPlayers: vi.fn(),
    requestPlayerMatches: vi.fn(),
  };
  const readMatchIds = (tPuuid: string) =>
    TestBed.inject(SavedMatchesService)
      .getMatchesOfPlayer(tPuuid)
      .map(({ matchId }) => matchId);

  async function openApp(): Promise<LocalDataService> {
    const svLocalData = TestBed.inject(LocalDataService);
    await svLocalData.loadBeforeShowingApp();
    TestBed.tick();
    return svLocalData;
  }

  beforeEach(() => {
    localStorage.clear();
    oApi.requestLocalMatches.mockReset().mockResolvedValue(oFile);
    oApi.requestLocalPlayers.mockReset().mockResolvedValue({ players: [], lastPuuid: null });
    oApi.requestPlayerMatches.mockReset().mockResolvedValue([]);
    TestBed.configureTestingModule({ providers: [{ provide: BackendApiService, useValue: oApi }] });
  });

  it('gives each known player their matches, and the others when they are found', async () => {
    const svPlayers = TestBed.inject(SavedPlayersService);
    svPlayers.savePlayerAndMakeActive(oPlayer);
    await openApp();
    expect(readMatchIds('p1')).toEqual(['LA2_2', 'LA2_1']);
    expect(readMatchIds('p2')).toEqual([]);

    svPlayers.savePlayerAndMakeActive({ ...oPlayer, puuid: 'p2' });
    TestBed.tick();
    expect(readMatchIds('p2')).toEqual(['LA2_3']);
    expect(oApi.requestLocalMatches).toHaveBeenCalledTimes(1);
  });

  it('brings back players and matches to a browser that lost them', async () => {
    const oFound = { players: [oPlayer, { ...oPlayer, puuid: 'p2' }], lastPuuid: 'p2' };
    oApi.requestLocalPlayers.mockResolvedValue(oFound);
    await openApp();
    const svPlayers = TestBed.inject(SavedPlayersService);
    expect(svPlayers.cpActivePlayer()!.puuid).toBe('p2');
    expect([readMatchIds('p1').length, readMatchIds('p2').length]).toEqual([2, 1]);

    svPlayers.makePlayerActive('p1');
    await openApp();
    expect(svPlayers.cpActivePlayer()!.puuid).toBe('p1');
    expect(svPlayers.sgSavedPlayers()).toHaveLength(2);
  });

  it('does not bring back a removed player until they are searched again', async () => {
    oApi.requestLocalPlayers.mockResolvedValue({ players: [oPlayer], lastPuuid: 'p1' });
    await openApp();
    TestBed.inject(SavedPlayersService).removeEveryPlayer();

    const reopenBrowser = () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [{ provide: BackendApiService, useValue: oApi }],
      });
    };
    reopenBrowser();
    await openApp();
    expect(TestBed.inject(SavedPlayersService).sgSavedPlayers()).toEqual([]);

    TestBed.inject(SavedPlayersService).savePlayerAndMakeActive(oPlayer);
    reopenBrowser();
    await openApp();
    expect(TestBed.inject(SavedPlayersService).sgSavedPlayers()).toEqual([oPlayer]);
  });

  it('leaves the player without matches, and without errors, when there are none', async () => {
    TestBed.inject(SavedPlayersService).savePlayerAndMakeActive(oPlayer);
    const aNothingLocal = [
      () => Promise.resolve({}),
      () => Promise.resolve({ error: 'No local matches' }),
      () => Promise.reject(new HttpErrorResponse({ status: 404 })),
    ];
    for (const answer of aNothingLocal) {
      oApi.requestLocalMatches.mockImplementationOnce(answer);
      const svLocalData = await openApp();
      expect(readMatchIds('p1')).toEqual([]);
      expect(svLocalData.sgMatchesError()).toBeNull();
    }
  });

  it('explains any other error', async () => {
    TestBed.inject(SavedPlayersService).savePlayerAndMakeActive(oPlayer);
    oApi.requestLocalMatches.mockRejectedValueOnce(new HttpErrorResponse({ status: 0 }));
    const svLocalData = await openApp();
    expect(svLocalData.sgMatchesError()!(SPANISH_TEXTS)).toContain('El backend no responde');

    oApi.requestLocalMatches.mockResolvedValueOnce({ p1: { LA2_1: { matchId: 'LA2_1' } } });
    await openApp();
    expect(svLocalData.sgMatchesError()!(SPANISH_TEXTS)).toContain('kills');
  });

  it('opens the app even if the backend never answers, and holds the automatic update', async () => {
    vi.useFakeTimers();
    TestBed.inject(SavedPlayersService).savePlayerAndMakeActive(oPlayer);
    TestBed.inject(AppSettingsService).changeSettings({ updateIntervalSeconds: 60 });
    TestBed.inject(AutomaticUpdateService);
    let answer = (_oResponse: unknown) => {};
    oApi.requestLocalMatches.mockReturnValue(new Promise((resolve) => (answer = resolve)));

    const pOpened = TestBed.inject(LocalDataService).loadBeforeShowingApp();
    await vi.advanceTimersByTimeAsync(1000);
    await pOpened;
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(5000);
    expect(oApi.requestPlayerMatches).not.toHaveBeenCalled();

    answer(oFile);
    await vi.advanceTimersByTimeAsync(0);
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(1);
    expect(readMatchIds('p1')).toHaveLength(2);
    expect(oApi.requestPlayerMatches).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
