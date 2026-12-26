import { FrameMeasures, measureFrame } from './measure-frame';

type IsDrawn = (nX: number, nY: number) => boolean;

function drawPixels(nWidth: number, nHeight: number, isDrawn: IsDrawn): Uint8ClampedArray {
  const aPixels = new Uint8ClampedArray(nWidth * nHeight * 4);
  for (let nY = 0; nY < nHeight; nY++) {
    for (let nX = 0; nX < nWidth; nX++) {
      if (isDrawn(nX, nY)) aPixels[(nY * nWidth + nX) * 4 + 3] = 255;
    }
  }
  return aPixels;
}

function readMeasures(nWidth: number, nHeight: number, isDrawn: IsDrawn): FrameMeasures {
  const oReading = measureFrame(drawPixels(nWidth, nHeight, isDrawn), nWidth, nHeight);
  if (oReading.problem !== null) throw new Error(oReading.problem);
  return oReading.measures;
}

const isPlainFrame: IsDrawn = (nX, nY) => nX < 10 || nY < 10 || nX >= 190 || nY >= 90;

describe('panel frame', () => {
  it('cuts a plain frame at its own thickness', () => {
    const oMeasures = readMeasures(200, 100, isPlainFrame);
    expect(oMeasures.slicePercents).toEqual({ top: 10, right: 5, bottom: 10, left: 5 });
    expect(oMeasures.edgeThicknesses).toEqual({ top: 1, right: 1, bottom: 1, left: 1 });
    expect(oMeasures.cornerRadius).toBe(0);
  });

  it('keeps corner ornaments whole and measures the sides apart', () => {
    const isOrnament: IsDrawn = (nX, nY) =>
      Math.min(nX, 199 - nX) < 30 && Math.min(nY, 99 - nY) < 30;
    const oMeasures = readMeasures(
      200,
      100,
      (nX, nY) => isPlainFrame(nX, nY) || isOrnament(nX, nY),
    );
    expect(oMeasures.slicePercents).toEqual({ top: 30, right: 15, bottom: 30, left: 15 });
    expect(oMeasures.edgeThicknesses.top).toBeCloseTo(1 / 3);
  });

  it('does not cut an ornament in the middle of a side', () => {
    const isGem: IsDrawn = (nX, nY) => nX >= 90 && nX < 110 && nY < 25;
    const oMeasures = readMeasures(200, 100, (nX, nY) => isPlainFrame(nX, nY) || isGem(nX, nY));
    expect(oMeasures.slicePercents.top).toBe(25);
    expect(oMeasures.slicePercents.bottom).toBe(10);
  });

  it('follows rounded corners', () => {
    const measureDistance = (nX: number, nY: number): number =>
      Math.hypot(Math.max(40 - nX, nX - 159, 0), Math.max(40 - nY, nY - 159, 0));
    const isRounded: IsDrawn = (nX, nY) =>
      measureDistance(nX, nY) <= 40 && !(measureDistance(nX, nY) < 32 && !isPlainEdge(nX, nY));
    const isPlainEdge: IsDrawn = (nX, nY) => nX < 8 || nY < 8 || nX >= 192 || nY >= 192;
    const { cornerRadius, slicePercents } = readMeasures(200, 200, isRounded);
    expect((cornerRadius * slicePercents.left * 200) / 100).toBeCloseTo(40, -1);
    expect(cornerRadius).toBeGreaterThan(0.8);
  });

  it('leaves out the transparent margin around the frame', () => {
    const aPixels = drawPixels(220, 120, (nX, nY) => {
      const isInside = nX >= 10 && nX < 210 && nY >= 10 && nY < 110;
      return isInside && isPlainFrame(nX - 10, nY - 10);
    });
    expect(measureFrame(aPixels, 220, 120)).toMatchObject({
      box: { x: 10, y: 10, width: 200, height: 100 },
      measures: { slicePercents: { top: 10, left: 5 } },
    });
  });

  it('rejects images without a drawing or with a filled center', () => {
    expect(
      measureFrame(
        drawPixels(50, 50, () => false),
        50,
        50,
      ).problem,
    ).toBe('isEmpty');
    expect(
      measureFrame(
        drawPixels(50, 50, () => true),
        50,
        50,
      ).problem,
    ).toBe('isCenterFilled');
  });
});
