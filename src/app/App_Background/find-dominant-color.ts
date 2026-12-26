const HUE_GROUPS = 12;
const MINIMUM_ALPHA = 128;

interface ColorSum {
  weight: number;
  red: number;
  green: number;
  blue: number;
}

// The color that stands out in an image. A plain average mixes opposite colors into gray, so pixels
// are grouped by hue, vivid ones count more, and only the strongest group is averaged.
export function findDominantColor(aPixels: ArrayLike<number>): string | null {
  const aGroups = Array.from({ length: HUE_GROUPS }, createEmptySum);
  const oGrays = createEmptySum();
  for (let nIndex = 0; nIndex < aPixels.length; nIndex += 4) {
    if (aPixels[nIndex + 3] < MINIMUM_ALPHA) continue;
    const [nRed, nGreen, nBlue] = [aPixels[nIndex], aPixels[nIndex + 1], aPixels[nIndex + 2]];
    const nVividness = (Math.max(nRed, nGreen, nBlue) - Math.min(nRed, nGreen, nBlue)) / 255;
    addColor(oGrays, 1 - nVividness, nRed, nGreen, nBlue);
    if (nVividness === 0) continue;
    const nGroup = Math.floor(calculateHue(nRed, nGreen, nBlue) * HUE_GROUPS) % HUE_GROUPS;
    addColor(aGroups[nGroup], nVividness, nRed, nGreen, nBlue);
  }
  const oStrongest = aGroups.reduce((oBest, oGroup) =>
    oGroup.weight > oBest.weight ? oGroup : oBest,
  );
  // Less than 2% of color is a black and white image with noise.
  const oChosen = oStrongest.weight > oGrays.weight * 0.02 ? oStrongest : oGrays;
  if (oChosen.weight === 0) return null;
  const aChannels = [oChosen.red, oChosen.green, oChosen.blue].map((nSum) =>
    Math.round(nSum / oChosen.weight),
  );
  return `rgb(${aChannels.join(' ')})`;
}

const SAMPLE_SIDE = 48;

export function readImageColor(elImage: HTMLImageElement): string | null {
  const elCanvas = document.createElement('canvas');
  elCanvas.width = SAMPLE_SIDE;
  elCanvas.height = SAMPLE_SIDE;
  const oContext = elCanvas.getContext('2d')!;
  try {
    oContext.drawImage(elImage, 0, 0, SAMPLE_SIDE, SAMPLE_SIDE);
    return findDominantColor(oContext.getImageData(0, 0, SAMPLE_SIDE, SAMPLE_SIDE).data);
  } catch {
    return null; // The browser did not allow reading it: panels keep their usual color
  }
}

function createEmptySum(): ColorSum {
  return { weight: 0, red: 0, green: 0, blue: 0 };
}

function addColor(
  oSum: ColorSum,
  nWeight: number,
  nRed: number,
  nGreen: number,
  nBlue: number,
): void {
  oSum.weight += nWeight;
  oSum.red += nRed * nWeight;
  oSum.green += nGreen * nWeight;
  oSum.blue += nBlue * nWeight;
}

// From 0 to 1: red, yellow, green, cyan, blue, magenta and back to red.
function calculateHue(nRed: number, nGreen: number, nBlue: number): number {
  const nMaximum = Math.max(nRed, nGreen, nBlue);
  const nRange = nMaximum - Math.min(nRed, nGreen, nBlue);
  let nSixth: number;
  if (nMaximum === nRed) nSixth = (nGreen - nBlue) / nRange;
  else if (nMaximum === nGreen) nSixth = (nBlue - nRed) / nRange + 2;
  else nSixth = (nRed - nGreen) / nRange + 4;
  return ((nSixth + 6) % 6) / 6;
}
