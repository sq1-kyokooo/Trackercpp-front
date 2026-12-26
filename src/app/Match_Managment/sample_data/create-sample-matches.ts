import { createRepeatableRandomGenerator } from '../../Performance_Trends/calculation/repeatable-random';
import { SavedPlayer } from '../../User_Managment/saved-player.model';
import { PlayedMatch } from '../played-match.model';

export const SAMPLE_PLAYER: SavedPlayer = {
  puuid: 'sample-player',
  gameName: 'Sample',
  tagLine: 'DEMO',
  isSample: true,
};

const SAMPLE_MATCH_COUNT = 42;
const SAMPLE_CHAMPIONS = ['Ahri', 'Orianna', 'Syndra', 'Viktor', 'Zed'];
const MILLISECONDS_PER_HOUR = 3_600_000;

// Invented matches, always the same ones. In the last five, CS drops and vision rises,
// so the trends screen has something to show.
export function createSampleMatches(nNowMs: number): PlayedMatch[] {
  const generateNumber = createRepeatableRandomGenerator(7);
  const pickBetween = (nMinimum: number, nMaximum: number) =>
    nMinimum + generateNumber() * (nMaximum - nMinimum);

  return Array.from({ length: SAMPLE_MATCH_COUNT }, (bUnusedValue, nIndex) => {
    const isRecent = nIndex < 5;
    const isSupportGame = nIndex % 9 === 8;
    const nMinutes = pickBetween(22, 38);
    const nStartedAtMs = nNowMs - (nIndex * 15 + 3) * MILLISECONDS_PER_HOUR;
    const nCreepPerMinute = isSupportGame ? 1.2 : pickBetween(6.4, 8.2) * (isRecent ? 0.84 : 1);
    const nVisionPerMinute = isSupportGame ? 2.1 : pickBetween(0.6, 0.95) * (isRecent ? 1.25 : 1);
    return {
      matchId: `SAMPLE_${SAMPLE_MATCH_COUNT - nIndex}`,
      isWin: generateNumber() > (isRecent ? 0.6 : 0.46),
      championName: isSupportGame
        ? 'Lulu'
        : SAMPLE_CHAMPIONS[Math.floor(generateNumber() * SAMPLE_CHAMPIONS.length)],
      kills: Math.round(pickBetween(2, 11)),
      deaths: Math.round(pickBetween(2, 8)),
      assists: Math.round(pickBetween(4, 13)),
      itemsBought: Math.round(pickBetween(14, 26)),
      visionPoints: Math.round(nVisionPerMinute * nMinutes),
      wardsPlaced: Math.round(pickBetween(6, 14)),
      wardsKilled: Math.round(pickBetween(0, 5)),
      totalDamage: Math.round(pickBetween(560, 860) * nMinutes),
      queueId: nIndex % 7 === 6 ? 440 : 420,
      creepScore: Math.round(nCreepPerMinute * nMinutes),
      totalGold: Math.round(pickBetween(370, 460) * nMinutes * (isRecent ? 0.95 : 1)),
      durationSeconds: Math.round(nMinutes * 60),
      startedAtMs: nStartedAtMs,
      endedAtMs: nStartedAtMs + Math.round(nMinutes * 60_000),
      teamPosition: isSupportGame ? 'UTILITY' : 'MIDDLE',
    };
  });
}
