import { PlayedMatch } from './played-match.model';

export function formatMatchDuration(nTotalSeconds: number): string {
  const nMinutes = Math.floor(nTotalSeconds / 60);
  const nSeconds = Math.floor(nTotalSeconds % 60);
  return `${nMinutes}:${String(nSeconds).padStart(2, '0')}`;
}

export function findMostPlayedChampion(aMatches: PlayedMatch[]): string | null {
  const mCountByChampion = new Map<string, number>();
  for (const { championName } of aMatches) {
    if (championName === null) continue;
    mCountByChampion.set(championName, (mCountByChampion.get(championName) ?? 0) + 1);
  }
  const aSorted = [...mCountByChampion.entries()].sort((aFirst, aSecond) => aSecond[1] - aFirst[1]);
  return aSorted[0]?.[0] ?? null;
}
