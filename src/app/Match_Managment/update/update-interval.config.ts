// Seconds between automatic updates. 0 means that the player updates by hand.
export const MANUAL_UPDATE = 0;
export const SHORTEST_UPDATE_INTERVAL = 60;
export const LONGEST_UPDATE_INTERVAL = 3600;

// An empty field, or anything that is not a positive number, means updating by hand.
export function readTypedInterval(tTypedSeconds: string): number {
  const nSeconds = Math.round(Number(tTypedSeconds));
  if (!(nSeconds > 0)) return MANUAL_UPDATE;
  return Math.min(Math.max(nSeconds, SHORTEST_UPDATE_INTERVAL), LONGEST_UPDATE_INTERVAL);
}
