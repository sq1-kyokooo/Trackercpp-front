// Shapes exactly as the C++ backend sends them. Nothing outside Api_Connection uses these.

export interface BackendPlayerResponse {
  Name: string;
  TagLine: string;
  Puuid: string;
}

// Same keys as matches::utils::ParseMatchToJson in the backend (Utils.hpp).
export interface BackendMatchResponse {
  matchId: string;
  win: boolean;
  kills: number;
  deaths: number;
  assists: number;
  itemsBuyed: number;
  visionPoints: number;
  wardsPlaced: number;
  wardsKilled: number;
  totalDamage: number;
  queueId: number;
  cs: number;
  totalGold: number;
  secondsTimeMatch: number;
  gameStartTimeStamp: number;
  gameEndTimeStamp: number;
  teamPosition: string;
  championName?: string;
}

// The whole UserData.json: every player searched, and the last one.
export interface BackendLocalPlayersResponse {
  players?: Record<string, { gameName: string; tagLine: string }>;
  lastPuuid?: string;
}

// The whole Matches.json: every saved player's matches, first by puuid and then by match ID.
export type BackendMatchesResponse = Record<string, Record<string, BackendMatchResponse>>;
