// Round numbers (steps of 1, 2 or 5) that cover every value, starting at zero.
export function calculateAxisTicks(nHighestValue: number, nWantedTicks = 4): number[] {
  if (nHighestValue <= 0) return [0, 1];
  const nRoughStep = nHighestValue / nWantedTicks;
  const nMagnitude = 10 ** Math.floor(Math.log10(nRoughStep));
  const nStep = [1, 2, 5, 10]
    .map((nFactor) => nFactor * nMagnitude)
    .find((nOption) => nOption >= nRoughStep)!;
  const nTickCount = Math.ceil(nHighestValue / nStep - 1e-9);
  return Array.from({ length: nTickCount + 1 }, (bUnusedValue, nIndex) =>
    Number((nIndex * nStep).toPrecision(12)),
  );
}
