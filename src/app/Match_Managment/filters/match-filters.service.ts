import { Injectable, computed, inject, linkedSignal } from '@angular/core';
import { SavedPlayersService } from '../../User_Managment/saved-players.service';
import { PlayedMatch, isRemake } from '../played-match.model';
import { SavedMatchesService } from '../saved-matches.service';

export const ALL_OPTIONS = 'all';

// Comparing a support game with a mid game says nothing, so the app starts on the
// queue and position the player uses most.
@Injectable({ providedIn: 'root' })
export class MatchFiltersService {
  private readonly svPlayers = inject(SavedPlayersService);
  private readonly svMatches = inject(SavedMatchesService);

  private readonly cpActivePuuid = computed(() => this.svPlayers.cpActivePlayer()?.puuid);

  // Null = nothing chosen by hand. Both go back to null when the active player changes.
  private readonly sgChosenQueue = linkedSignal<string | undefined, string | null>({
    source: this.cpActivePuuid,
    computation: () => null,
  });
  private readonly sgChosenPosition = linkedSignal<string | undefined, string | null>({
    source: this.cpActivePuuid,
    computation: () => null,
  });

  readonly cpAvailableQueues = computed(() =>
    listValuesByFrequency(this.svMatches.cpActivePlayerMatches().map(getQueueAsText)),
  );
  readonly cpSelectedQueue = computed(
    () => this.sgChosenQueue() ?? this.cpAvailableQueues()[0] ?? ALL_OPTIONS,
  );

  private readonly cpMatchesInQueue = computed(() => {
    const tQueue = this.cpSelectedQueue();
    return this.svMatches
      .cpActivePlayerMatches()
      .filter((oMatch) => tQueue === ALL_OPTIONS || getQueueAsText(oMatch) === tQueue);
  });

  readonly cpAvailablePositions = computed(() =>
    listValuesByFrequency(this.cpMatchesInQueue().map((oMatch) => oMatch.teamPosition)),
  );
  readonly cpSelectedPosition = computed(() => {
    const tChosen = this.sgChosenPosition();
    const aAvailable = this.cpAvailablePositions();
    const isStillValid =
      tChosen === ALL_OPTIONS || (tChosen !== null && aAvailable.includes(tChosen));
    return isStillValid ? tChosen! : (aAvailable[0] ?? ALL_OPTIONS);
  });

  readonly cpFilteredMatches = computed<PlayedMatch[]>(() => {
    const tPosition = this.cpSelectedPosition();
    return this.cpMatchesInQueue().filter(
      (oMatch) => tPosition === ALL_OPTIONS || oMatch.teamPosition === tPosition,
    );
  });
  readonly cpFilteredMatchesWithoutRemakes = computed(() =>
    this.cpFilteredMatches().filter((oMatch) => !isRemake(oMatch)),
  );

  selectQueue(tQueue: string): void {
    this.sgChosenQueue.set(tQueue);
  }

  selectPosition(tPosition: string): void {
    this.sgChosenPosition.set(tPosition);
  }
}

function getQueueAsText(oMatch: PlayedMatch): string {
  return String(oMatch.queueId);
}

function listValuesByFrequency(aValues: string[]): string[] {
  const mCountByValue = new Map<string, number>();
  for (const tValue of aValues) mCountByValue.set(tValue, (mCountByValue.get(tValue) ?? 0) + 1);
  return [...mCountByValue.entries()]
    .sort((aFirst, aSecond) => aSecond[1] - aFirst[1])
    .map(([tValue]) => tValue);
}
