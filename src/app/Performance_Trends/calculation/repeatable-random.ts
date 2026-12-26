// Random-looking numbers between 0 and 1, always the same ones for the same seed.
export function createRepeatableRandomGenerator(nSeed: number): () => number {
  let nState = nSeed;
  return () => {
    nState = (nState * 48271) % 2147483647;
    return nState / 2147483647;
  };
}
