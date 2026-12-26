import type { RegionCluster } from '../Api_Connection/region-clusters.config';

export interface SavedPlayer {
  puuid: string;
  gameName: string;
  tagLine: string;
  isSample: boolean;
  region?: RegionCluster; // Where the player was found. Missing in those saved before it existed
}

export function formatRiotId(oPlayer: SavedPlayer): string {
  return `${oPlayer.gameName}#${oPlayer.tagLine}`;
}
