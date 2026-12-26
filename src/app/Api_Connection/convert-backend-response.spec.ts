import { parseRiotId } from '../User_Managment/search/parse-riot-id';
import { SPANISH_TEXTS } from '../Language_Translation/texts/spanish-texts';
import { BackendMatchResponse } from './backend-responses.model';
import {
  UnexpectedBackendResponseError,
  convertBackendMatchToPlayedMatch,
  convertBackendMatchesOfPlayer,
  convertLocalPlayers,
} from './convert-backend-response';
import { describeApiErrorForUser } from './describe-api-error';

const oBackendMatch: BackendMatchResponse = {
  matchId: 'LA2_1',
  win: false,
  kills: 1,
  deaths: 0,
  assists: 3,
  itemsBuyed: 12,
  visionPoints: 20,
  wardsPlaced: 8,
  wardsKilled: 2,
  totalDamage: 15000,
  queueId: 420,
  cs: 190,
  totalGold: 11000,
  secondsTimeMatch: 1700,
  gameStartTimeStamp: 1,
  gameEndTimeStamp: 2,
  teamPosition: 'MIDDLE',
};

describe('backend response conversion', () => {
  it('accepts the JSON of ParseMatchToJson, with and without championName', () => {
    const oMatch = convertBackendMatchToPlayedMatch(oBackendMatch);
    expect(oMatch).toMatchObject({ creepScore: 190, itemsBought: 12, championName: null });
    const oWithChampion = { ...oBackendMatch, championName: 'Zed' };
    expect(convertBackendMatchToPlayedMatch(oWithChampion).championName).toBe('Zed');
  });

  it("takes only the asked player's matches out of the whole file", () => {
    const oFile = {
      p1: { LA2_1: oBackendMatch, LA2_2: { ...oBackendMatch, matchId: 'LA2_2' } },
      p2: { LA2_1: { ...oBackendMatch, kills: 9 } },
    };
    const aMatches = convertBackendMatchesOfPlayer(oFile, 'p1');
    expect(aMatches.map(({ matchId, kills }) => [matchId, kills])).toEqual([
      ['LA2_1', 1],
      ['LA2_2', 1],
    ]);
    expect(convertBackendMatchesOfPlayer({ error: 'No ranked matches' }, 'p1')).toEqual([]);
    for (const oInvalid of [{}, [], null, { status: 'success' }]) {
      expect(() => convertBackendMatchesOfPlayer(oInvalid, 'p1')).toThrow(
        UnexpectedBackendResponseError,
      );
    }
  });

  it('reads the players of UserData.json, also when there are none', () => {
    const oFile = { players: { p1: { gameName: 'Test', tagLine: 'LAS' } }, lastPuuid: 'p1' };
    const oPlayer = { puuid: 'p1', gameName: 'Test', tagLine: 'LAS', isSample: false };
    expect(convertLocalPlayers(oFile)).toEqual({ players: [oPlayer], lastPuuid: 'p1' });
    expect(convertLocalPlayers({})).toEqual({ players: [], lastPuuid: null });
    for (const oInvalid of [null, [], { players: { p1: {} } }]) {
      expect(() => convertLocalPlayers(oInvalid)).toThrow(UnexpectedBackendResponseError);
    }
  });

  it('names the missing keys instead of saving broken matches', () => {
    const { cs: bRemovedValue, ...oIncompleteMatch } = oBackendMatch;
    const convertIncomplete = () =>
      convertBackendMatchToPlayedMatch(oIncompleteMatch as BackendMatchResponse);
    expect(convertIncomplete).toThrow(UnexpectedBackendResponseError);
    try {
      convertIncomplete();
    } catch (eConversion) {
      expect(describeApiErrorForUser(eConversion)(SPANISH_TEXTS)).toContain('inválidos: cs.');
    }
  });

  it('reads Riot IDs with spaces and rejects incomplete ones', () => {
    expect(parseRiotId(' Hide on bush#KR1 ')).toEqual({ gameName: 'Hide on bush', tagLine: 'KR1' });
    for (const tInvalid of ['', 'Name', 'Name#', '#LAS', 'a#b#c']) {
      expect(parseRiotId(tInvalid)).toBeNull();
    }
  });
});
