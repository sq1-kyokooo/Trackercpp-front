import { TestBed } from '@angular/core/testing';
import { BackendApiService } from '../../Api_Connection/backend-api.service';
import { AppSettingsService } from '../../App_Settings/app-settings.service';
import { SPANISH_TEXTS } from '../../Language_Translation/texts/spanish-texts';
import { SavedPlayer } from '../../User_Managment/saved-player.model';
import { SavedPlayersService } from '../../User_Managment/saved-players.service';
import { createSampleMatches } from '../sample_data/create-sample-matches';
import { LocalDataService } from '../../Local_Data/local-data.service';
import { AutomaticUpdateService } from './automatic-update.service';
import { readTypedInterval } from './update-interval.config';
import { UpdateMatchesService } from './update-matches.service';

const oPlayer: SavedPlayer = { puuid: 'p1', gameName: 'Test', tagLine: 'LAS', isSample: false };
const oOtherPlayer: SavedPlayer = { ...oPlayer, puuid: 'p2' };

describe('automatic update', () => {
  const oApi = {
    requestPlayerMatches: vi.fn(),
    requestLocalMatches: async () => ({}),
    requestLocalPlayers: async () => ({ players: [], lastPuuid: null }),
  };

  async function letSecondsPass(nSeconds: number): Promise<void> {
    await vi.advanceTimersByTimeAsync(0);
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(nSeconds * 1000);
    TestBed.tick();
  }

  function startWith(nIntervalSeconds: number, oActivePlayer = oPlayer): void {
    TestBed.inject(SavedPlayersService).savePlayerAndMakeActive(oActivePlayer);
    TestBed.inject(AppSettingsService).changeSettings({ updateIntervalSeconds: nIntervalSeconds });
    TestBed.inject(AutomaticUpdateService);
    void TestBed.inject(LocalDataService).loadBeforeShowingApp();
  }

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    oApi.requestPlayerMatches.mockReset().mockResolvedValue([]);
    TestBed.configureTestingModule({ providers: [{ provide: BackendApiService, useValue: oApi }] });
  });
  afterEach(() => vi.useRealTimers());

  it('keeps the typed seconds between 60 and 3600, and takes empty or 0 as by hand', () => {
    const aTyped = ['', '0', '-5', 'abc', '1', '60', '90', '3600', '99999'];
    expect(aTyped.map(readTypedInterval)).toEqual([0, 0, 0, 0, 60, 60, 90, 3600, 3600]);
  });

  it('asks for nothing by default, nor for the sample player', async () => {
    expect(TestBed.inject(AppSettingsService).sgSettings().updateIntervalSeconds).toBe(0);
    startWith(0);
    await letSecondsPass(7200);
    startWith(60, { ...oPlayer, isSample: true });
    await letSecondsPass(7200);
    expect(oApi.requestPlayerMatches).not.toHaveBeenCalled();
  });

  it('updates when the app opens and then once per interval, until it is turned off', async () => {
    startWith(60);
    await letSecondsPass(1);
    expect(oApi.requestPlayerMatches).toHaveBeenCalledTimes(1);
    await letSecondsPass(58);
    expect(oApi.requestPlayerMatches).toHaveBeenCalledTimes(1);
    await letSecondsPass(2);
    expect(oApi.requestPlayerMatches).toHaveBeenCalledTimes(2);

    TestBed.inject(AppSettingsService).changeSettings({ updateIntervalSeconds: 0 });
    await letSecondsPass(7200);
    expect(oApi.requestPlayerMatches).toHaveBeenCalledTimes(2);
  });

  it('keeps trying after an error', async () => {
    oApi.requestPlayerMatches.mockRejectedValueOnce(new Error());
    startWith(60);
    await letSecondsPass(1);
    expect(TestBed.inject(UpdateMatchesService).sgUpdateStatus()!.isError).toBe(true);
    await letSecondsPass(60);
    expect(TestBed.inject(UpdateMatchesService).sgUpdateStatus()!.isError).toBe(false);
  });

  it('follows the active player, without asking twice for one that was just updated', async () => {
    startWith(60);
    await letSecondsPass(1);
    TestBed.inject(SavedPlayersService).savePlayerAndMakeActive(oOtherPlayer);
    await letSecondsPass(1);
    TestBed.inject(SavedPlayersService).makePlayerActive('p1');
    await letSecondsPass(1);
    const aAskedPuuids = oApi.requestPlayerMatches.mock.calls.map(([tPuuid]) => tPuuid);
    expect(aAskedPuuids).toEqual(['p1', 'p2']);
  });

  it('leaves the last message on screen while it searches, unless the player asks', async () => {
    const svUpdate = TestBed.inject(UpdateMatchesService);
    const readMessage = () => svUpdate.sgUpdateStatus()!.message(SPANISH_TEXTS);
    oApi.requestPlayerMatches.mockResolvedValueOnce(createSampleMatches(0).slice(0, 1));
    await svUpdate.downloadNewMatches(oPlayer);

    const pUpdate = svUpdate.downloadNewMatches(oPlayer, true);
    expect(svUpdate.sgUpdateStatus()).toMatchObject({ isRunning: true, isAutomatic: true });
    expect(readMessage()).toBe('Se guardó 1 partida nueva.');
    void svUpdate.downloadNewMatches(oPlayer);
    expect(readMessage()).toContain('Buscando');
    await pUpdate;
    expect(readMessage()).toBe('No hay partidas nuevas.');
    expect(oApi.requestPlayerMatches).toHaveBeenCalledTimes(2);
  });
});
