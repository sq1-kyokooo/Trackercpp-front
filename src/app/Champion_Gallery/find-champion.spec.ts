import { findChampion, listSplashArtUrls } from './find-champion';

describe('findChampion', () => {
  it('finds champions by ID or name, in any letter case', () => {
    expect(findChampion('zed')?.id).toBe('Zed');
    expect(findChampion('MonkeyKing')?.names.en).toBe('Wukong');
    expect(findChampion('Wukong')?.id).toBe('MonkeyKing');
    expect(findChampion('FiddleSticks')?.id).toBe('Fiddlesticks');
    expect(findChampion('ゼド')?.id).toBe('Zed');
    expect(findChampion("Kai'Sa")?.id).toBe('Kaisa');
  });

  it('answers null when there is no name or nobody has it', () => {
    expect(findChampion(null)).toBeNull();
    expect(findChampion('Nobody')).toBeNull();
  });

  it('offers a second image in case the first one does not exist', () => {
    expect(listSplashArtUrls(findChampion('Zed')!)).toHaveLength(2);
  });
});
