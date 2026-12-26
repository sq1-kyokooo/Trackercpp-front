export const STORAGE_KEY_PREFIX = 'loltracker.';

export const STORAGE_KEYS = {
  savedPlayers: `${STORAGE_KEY_PREFIX}savedPlayers`,
  activePlayerPuuid: `${STORAGE_KEY_PREFIX}activePlayerPuuid`,
  removedPlayers: `${STORAGE_KEY_PREFIX}removedPlayers`,
  settings: `${STORAGE_KEY_PREFIX}settings`,
  uploadedBackground: `${STORAGE_KEY_PREFIX}uploadedBackground`,
  panelFrame: `${STORAGE_KEY_PREFIX}panelFrame`,
};

export function buildPlayerMatchesKey(tPuuid: string): string {
  return `${STORAGE_KEY_PREFIX}matches.${tPuuid}`;
}
