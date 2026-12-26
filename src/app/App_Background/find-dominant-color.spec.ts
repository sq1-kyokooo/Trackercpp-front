import { findDominantColor } from './find-dominant-color';

const repeatPixel = (aPixel: number[], nTimes: number): number[] =>
  Array.from({ length: nTimes }, () => aPixel).flat();

describe('dominant color', () => {
  it('chooses the strongest color instead of mixing opposite ones', () => {
    const aPixels = [
      ...repeatPixel([20, 60, 200, 255], 6),
      ...repeatPixel([200, 60, 20, 255], 4),
      ...repeatPixel([10, 10, 10, 255], 20),
    ];
    expect(findDominantColor(aPixels)).toBe('rgb(20 60 200)');
  });

  it('gives a gray for images without color', () => {
    expect(findDominantColor(repeatPixel([90, 90, 90, 255], 5))).toBe('rgb(90 90 90)');
  });

  it('ignores transparent pixels', () => {
    expect(findDominantColor(repeatPixel([200, 0, 0, 0], 5))).toBeNull();
  });
});
