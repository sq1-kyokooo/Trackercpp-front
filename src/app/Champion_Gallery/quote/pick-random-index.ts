// From 0 to nCount - 1, skipping the previous one unless it is the only one.
export function pickRandomIndex(
  nCount: number,
  nPreviousIndex: number | null,
  createRandomNumber: () => number = Math.random,
): number {
  if (nPreviousIndex === null || nCount < 2) return Math.floor(createRandomNumber() * nCount);
  const nIndex = Math.floor(createRandomNumber() * (nCount - 1));
  return nIndex < nPreviousIndex ? nIndex : nIndex + 1;
}
