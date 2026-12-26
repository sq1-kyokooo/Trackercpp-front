import type { TranslatableText } from '../Language_Translation/texts/app-texts.model';
import { PlayedMatch } from '../Match_Managment/played-match.model';
import { SavedPlayer } from '../User_Managment/saved-player.model';
import {
  BackendLocalPlayersResponse,
  BackendMatchResponse,
  BackendMatchesResponse,
  BackendPlayerResponse,
} from './backend-responses.model';

const REQUIRED_MATCH_NUMBERS = [
  'kills',
  'deaths',
  'assists',
  'itemsBuyed',
  'visionPoints',
  'wardsPlaced',
  'wardsKilled',
  'totalDamage',
  'queueId',
  'cs',
  'totalGold',
  'secondsTimeMatch',
  'gameStartTimeStamp',
  'gameEndTimeStamp',
] as const satisfies readonly (keyof BackendMatchResponse)[];

export class UnexpectedBackendResponseError extends Error {
  constructor(readonly describeDetail: TranslatableText) {
    super('Unexpected backend response');
  }
}

export function convertBackendPlayerToSavedPlayer(oResponse: BackendPlayerResponse): SavedPlayer {
  if (!oResponse?.Puuid || !oResponse.Name || !oResponse.TagLine) {
    throw new UnexpectedBackendResponseError(({ errors }) => errors.playerDataMissing);
  }
  return {
    puuid: oResponse.Puuid,
    gameName: oResponse.Name,
    tagLine: oResponse.TagLine,
    isSample: false,
  };
}

export interface LocalPlayers {
  players: SavedPlayer[];
  lastPuuid: string | null;
}

export function convertLocalPlayers(oResponse: unknown): LocalPlayers {
  if (!isObject(oResponse)) {
    throw new UnexpectedBackendResponseError(({ errors }) => errors.playerDataMissing);
  }
  const { players = {}, lastPuuid = null } = oResponse as BackendLocalPlayersResponse;
  const aPlayers = Object.entries(players).map(([tPuuid, oPlayer]) =>
    convertBackendPlayerToSavedPlayer({
      Puuid: tPuuid,
      Name: oPlayer?.gameName,
      TagLine: oPlayer?.tagLine,
    }),
  );
  return { players: aPlayers, lastPuuid };
}

export function convertBackendMatchesOfPlayer(oResponse: unknown, tPuuid: string): PlayedMatch[] {
  // Without ranked matches the backend answers 200 with { error: "No ranked matches", ... }.
  if (isObject(oResponse) && typeof oResponse['error'] === 'string') return [];

  const oPlayerMatches = isObject(oResponse) ? oResponse[tPuuid] : null;
  if (!isObject(oPlayerMatches)) {
    throw new UnexpectedBackendResponseError(({ errors }) => errors.playerMatchesExpected);
  }
  return Object.values(oPlayerMatches as BackendMatchesResponse[string]).map(
    convertBackendMatchToPlayedMatch,
  );
}

// Here it is normal that a player has nothing yet.
export function convertLocalMatchesOfPlayer(oResponse: unknown, tPuuid: string): PlayedMatch[] {
  if (isObject(oResponse) && !(tPuuid in oResponse)) return [];
  return convertBackendMatchesOfPlayer(oResponse, tPuuid);
}

function isObject(oValue: unknown): oValue is Record<string, unknown> {
  return typeof oValue === 'object' && oValue !== null && !Array.isArray(oValue);
}

export function convertBackendMatchToPlayedMatch(oResponse: BackendMatchResponse): PlayedMatch {
  const aInvalidKeys: string[] = REQUIRED_MATCH_NUMBERS.filter(
    (tKey) => !Number.isFinite(oResponse?.[tKey]),
  );
  if (typeof oResponse?.win !== 'boolean') aInvalidKeys.push('win');
  if (!oResponse?.matchId) aInvalidKeys.push('matchId');
  if (aInvalidKeys.length > 0) {
    const tInvalidKeys = aInvalidKeys.join(', ');
    throw new UnexpectedBackendResponseError(({ errors }) => errors.matchDataInvalid(tInvalidKeys));
  }
  return {
    matchId: oResponse.matchId,
    isWin: oResponse.win,
    championName: oResponse.championName || null,
    kills: oResponse.kills,
    deaths: oResponse.deaths,
    assists: oResponse.assists,
    itemsBought: oResponse.itemsBuyed,
    visionPoints: oResponse.visionPoints,
    wardsPlaced: oResponse.wardsPlaced,
    wardsKilled: oResponse.wardsKilled,
    totalDamage: oResponse.totalDamage,
    queueId: oResponse.queueId,
    creepScore: oResponse.cs,
    totalGold: oResponse.totalGold,
    durationSeconds: oResponse.secondsTimeMatch,
    startedAtMs: oResponse.gameStartTimeStamp,
    endedAtMs: oResponse.gameEndTimeStamp,
    teamPosition: oResponse.teamPosition ?? '',
  };
}
