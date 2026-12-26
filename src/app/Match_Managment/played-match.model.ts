export interface PlayedMatch {
  matchId: string;
  isWin: boolean;
  championName: string | null;
  kills: number;
  deaths: number;
  assists: number;
  itemsBought: number;
  visionPoints: number;
  wardsPlaced: number;
  wardsKilled: number;
  totalDamage: number;
  queueId: number;
  creepScore: number;
  totalGold: number;
  durationSeconds: number;
  startedAtMs: number;
  endedAtMs: number;
  teamPosition: string;
}

// Riot voids games abandoned in the first minutes. They would distort every per-minute average.
export const SHORTEST_VALID_MATCH_SECONDS = 300;

export function isRemake(oMatch: PlayedMatch): boolean {
  return oMatch.durationSeconds < SHORTEST_VALID_MATCH_SECONDS;
}
