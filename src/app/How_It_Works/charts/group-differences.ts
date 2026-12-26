export interface DifferenceGroup {
  start: number;
  end: number;
  count: number;
}

// Counts the differences in groups of the same width, with zero in the middle. The scale also
// reaches the player's own change, so it always fits in the chart.
export function groupDifferences(
  aDifferences: number[],
  nOwnDifference: number,
  nGroupCount: number, // Odd, so one group is centered on zero
): DifferenceGroup[] {
  const nLimit =
    1.05 *
    aDifferences.reduce(
      (nFarthest, nDifference) => Math.max(nFarthest, Math.abs(nDifference)),
      Math.abs(nOwnDifference) || 1e-6,
    );
  const nWidth = (nLimit * 2) / nGroupCount;
  const aGroups = Array.from({ length: nGroupCount }, (bUnusedValue, nIndex) => ({
    start: -nLimit + nIndex * nWidth,
    end: -nLimit + (nIndex + 1) * nWidth,
    count: 0,
  }));
  for (const nDifference of aDifferences) {
    aGroups[Math.min(nGroupCount - 1, Math.floor((nDifference + nLimit) / nWidth))].count++;
  }
  return aGroups;
}
