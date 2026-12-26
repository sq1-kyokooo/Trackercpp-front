export interface RiotId {
  gameName: string;
  tagLine: string;
}

// "Hide on bush#KR1" -> { gameName: 'Hide on bush', tagLine: 'KR1' }. Null when it is not a Riot ID.
export function parseRiotId(tTypedText: string): RiotId | null {
  const aParts = tTypedText.split('#').map((tPart) => tPart.trim());
  if (aParts.length !== 2 || aParts[0] === '' || aParts[1] === '') return null;
  return { gameName: aParts[0], tagLine: aParts[1] };
}
