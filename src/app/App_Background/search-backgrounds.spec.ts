import { ChampionBackground, buildThumbnailUrl } from './champion-background.model';
import { searchBackgrounds } from './search-backgrounds';

const oAhri: ChampionBackground = {
  championId: 'Ahri',
  imageName: 'Ahri_1',
  hasThumbnail: true,
  names: { es: 'Ahri Dinástica', en: 'Dynasty Ahri', ja: '王朝アーリ' },
};
const oWukong: ChampionBackground = {
  championId: 'MonkeyKing',
  imageName: 'MonkeyKing_1',
  hasThumbnail: false,
  names: { es: 'Wukong Volcánico', en: 'Volcanic Wukong', ja: '火山ウーコン' },
};
const aBackgrounds = [oAhri, oWukong];

describe('champion backgrounds', () => {
  it('searches without caring about accents, letter case or word order', () => {
    expect(searchBackgrounds(aBackgrounds, 'DINASTICA ahri', 'es')).toEqual([oAhri]);
    expect(searchBackgrounds(aBackgrounds, 'volcanic', 'en')).toEqual([oWukong]);
    expect(searchBackgrounds(aBackgrounds, 'アーリ', 'ja')).toEqual([oAhri]);
    expect(searchBackgrounds(aBackgrounds, '  ', 'es')).toEqual([]);
  });

  it('uses the full image when there is no thumbnail', () => {
    expect(buildThumbnailUrl(oAhri)).toContain('/tiles/Ahri_1.jpg');
    expect(buildThumbnailUrl(oWukong)).toContain('/splash/MonkeyKing_1.jpg');
  });
});
