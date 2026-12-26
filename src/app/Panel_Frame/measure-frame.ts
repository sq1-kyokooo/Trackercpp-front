export interface FrameSides {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

// Where to cut the image so that corners keep their shape and only the sides between them stretch.
export interface FrameMeasures {
  slicePercents: FrameSides; // Of the image's width or height, as border-image-slice expects
  // The rest are proportions of the largest slice, which is shown at the size chosen in Settings.
  sliceSizes: FrameSides;
  edgeThicknesses: FrameSides; // The sides alone, without corner ornaments
  cornerRadius: number; // How rounded the outside is, so the panel does not stick out of it
}

export interface FrameBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type FrameReading =
  | { problem: 'isEmpty' | 'isCenterFilled' }
  | { problem: null; box: FrameBox; measures: FrameMeasures };

interface EdgeProfile {
  outer: number[]; // Per column: empty pixels before the drawing starts
  inner: number[]; // Per column: where the drawing ends, looking only at the nearest half
}

const MINIMUM_ALPHA = 16;
const MINIMUM_SIDE = 6;
const MAXIMUM_CENTER_FILL = 0.02;
const MAXIMUM_CORNER = 0.45;
const FALLBACK_CORNER = 1 / 3;
// On the diagonal, a rounded corner of radius 1 leaves this much space on each axis.
const ROUNDED_CORNER_GAP = 1 - Math.SQRT1_2;

export function measureFrame(
  aPixels: ArrayLike<number>, // RGBA, as canvas returns it
  nImageWidth: number,
  nImageHeight: number,
): FrameReading {
  const oBox = findDrawnBox(aPixels, nImageWidth, nImageHeight);
  if (oBox === null || Math.min(oBox.width, oBox.height) < MINIMUM_SIDE) {
    return { problem: 'isEmpty' };
  }
  const { width, height } = oBox;
  const isDrawn = (nX: number, nY: number): boolean =>
    aPixels[((oBox.y + nY) * nImageWidth + oBox.x + nX) * 4 + 3] >= MINIMUM_ALPHA;
  if (isCenterFilled(isDrawn, width, height)) return { problem: 'isCenterFilled' };

  const oTop = readEdgeProfile(width, height, (nX, nDepth) => isDrawn(nX, nDepth));
  const oBottom = readEdgeProfile(width, height, (nX, nDepth) => isDrawn(nX, height - 1 - nDepth));
  const oLeft = readEdgeProfile(height, width, (nY, nDepth) => isDrawn(nDepth, nY));
  const oRight = readEdgeProfile(height, width, (nY, nDepth) => isDrawn(width - 1 - nDepth, nY));

  const nTolerance = Math.max(1, Math.min(width, height) * 0.005);
  const [nLeft, nRight] = findCornerLengths([oTop, oBottom], width, nTolerance);
  const [nTop, nBottom] = findCornerLengths([oLeft, oRight], height, nTolerance);

  // An ornament in the middle of a side can be deeper than the corners: it must not be cut.
  const oSlices: FrameSides = {
    top: Math.max(nTop, findDeepestPoint(oTop, nLeft, width - nRight)),
    right: Math.max(nRight, findDeepestPoint(oRight, nTop, height - nBottom)),
    bottom: Math.max(nBottom, findDeepestPoint(oBottom, nLeft, width - nRight)),
    left: Math.max(nLeft, findDeepestPoint(oLeft, nTop, height - nBottom)),
  };
  const nLargestSlice = Math.max(...Object.values(oSlices));
  const nCornerGap = findLargestCornerGap(isDrawn, width, height);

  return {
    problem: null,
    box: oBox,
    measures: {
      slicePercents: {
        top: (oSlices.top / height) * 100,
        right: (oSlices.right / width) * 100,
        bottom: (oSlices.bottom / height) * 100,
        left: (oSlices.left / width) * 100,
      },
      sliceSizes: divideSides(oSlices, nLargestSlice),
      edgeThicknesses: divideSides(
        {
          top: findMiddleValue(oTop.inner),
          right: findMiddleValue(oRight.inner),
          bottom: findMiddleValue(oBottom.inner),
          left: findMiddleValue(oLeft.inner),
        },
        nLargestSlice,
      ),
      cornerRadius: nCornerGap / ROUNDED_CORNER_GAP / nLargestSlice,
    },
  };
}

// Transparent margins around the frame would separate it from the panel, so they are left out.
function findDrawnBox(
  aPixels: ArrayLike<number>,
  nWidth: number,
  nHeight: number,
): FrameBox | null {
  let [nMinX, nMinY, nMaxX, nMaxY] = [nWidth, nHeight, -1, -1];
  for (let nY = 0; nY < nHeight; nY++) {
    for (let nX = 0; nX < nWidth; nX++) {
      if (aPixels[(nY * nWidth + nX) * 4 + 3] < MINIMUM_ALPHA) continue;
      nMinX = Math.min(nMinX, nX);
      nMaxX = Math.max(nMaxX, nX);
      nMinY = Math.min(nMinY, nY);
      nMaxY = nY;
    }
  }
  if (nMaxX < 0) return null;
  return { x: nMinX, y: nMinY, width: nMaxX - nMinX + 1, height: nMaxY - nMinY + 1 };
}

function isCenterFilled(
  isDrawn: (nX: number, nY: number) => boolean,
  nWidth: number,
  nHeight: number,
): boolean {
  let nDrawn = 0;
  let nTotal = 0;
  for (let nY = Math.floor(nHeight * 0.4); nY < nHeight * 0.6; nY++) {
    for (let nX = Math.floor(nWidth * 0.4); nX < nWidth * 0.6; nX++) {
      nTotal++;
      if (isDrawn(nX, nY)) nDrawn++;
    }
  }
  return nDrawn / nTotal > MAXIMUM_CENTER_FILL;
}

function readEdgeProfile(
  nLength: number,
  nDepthLimit: number,
  isDrawn: (nPosition: number, nDepth: number) => boolean,
): EdgeProfile {
  const oProfile: EdgeProfile = { outer: [], inner: [] };
  for (let nPosition = 0; nPosition < nLength; nPosition++) {
    let nOuter = 0;
    let nInner = 0;
    for (let nDepth = 0; nDepth < nDepthLimit / 2; nDepth++) {
      if (!isDrawn(nPosition, nDepth)) continue;
      if (nInner === 0) nOuter = nDepth;
      nInner = nDepth + 1;
    }
    oProfile.outer.push(nOuter);
    oProfile.inner.push(nInner);
  }
  return oProfile;
}

// The corner ends where the side starts to look like its own middle part.
function findCornerLengths(
  aProfiles: EdgeProfile[],
  nLength: number,
  nTolerance: number,
): [number, number] {
  const nNeededRun = Math.max(2, Math.round(nLength * 0.04));
  const measureFromStart = ({ outer, inner }: EdgeProfile): number => {
    const nUsualOuter = findMiddleValue(outer);
    const nUsualInner = findMiddleValue(inner);
    let nRun = 0;
    for (let nPosition = 0; nPosition < nLength / 2; nPosition++) {
      const isUsual =
        inner[nPosition] <= nUsualInner + nTolerance &&
        outer[nPosition] <= nUsualOuter + nTolerance;
      nRun = isUsual ? nRun + 1 : 0;
      if (nRun < nNeededRun) continue;
      const nCorner = nPosition - nRun + 1;
      if (nCorner <= nLength * MAXIMUM_CORNER) return Math.max(1, nCorner);
    }
    return Math.floor(nLength * FALLBACK_CORNER);
  };
  const flipProfile = ({ outer, inner }: EdgeProfile): EdgeProfile => ({
    outer: [...outer].reverse(),
    inner: [...inner].reverse(),
  });
  return [
    Math.max(...aProfiles.map(measureFromStart)),
    Math.max(...aProfiles.map(flipProfile).map(measureFromStart)),
  ];
}

function findDeepestPoint({ inner }: EdgeProfile, nStart: number, nEnd: number): number {
  return inner.slice(nStart, nEnd).reduce((nDeepest, nInner) => Math.max(nDeepest, nInner), 0);
}

// Median of the central part, so that ornaments and corners do not change it.
function findMiddleValue(aValues: number[]): number {
  const aCentral = aValues
    .slice(Math.floor(aValues.length * 0.25), Math.ceil(aValues.length * 0.75))
    .sort((nFirst, nSecond) => nFirst - nSecond);
  return aCentral[Math.floor(aCentral.length / 2)];
}

function findLargestCornerGap(
  isDrawn: (nX: number, nY: number) => boolean,
  nWidth: number,
  nHeight: number,
): number {
  const nLimit = Math.floor(Math.min(nWidth, nHeight) / 2);
  const measureGap = (isRight: boolean, isBottom: boolean): number => {
    for (let nStep = 0; nStep < nLimit; nStep++) {
      const nX = isRight ? nWidth - 1 - nStep : nStep;
      const nY = isBottom ? nHeight - 1 - nStep : nStep;
      if (isDrawn(nX, nY)) return nStep;
    }
    return 0; // Nothing drawn in this corner: there is no shape to follow
  };
  return Math.max(
    measureGap(false, false),
    measureGap(true, false),
    measureGap(false, true),
    measureGap(true, true),
  );
}

function divideSides(oSides: FrameSides, nDivisor: number): FrameSides {
  return {
    top: oSides.top / nDivisor,
    right: oSides.right / nDivisor,
    bottom: oSides.bottom / nDivisor,
    left: oSides.left / nDivisor,
  };
}
