// Rebuilds the list of backgrounds: every champion skin that has an image in Riot's Data Dragon.
// Run it when Riot releases skins:  npm run update-champion-backgrounds
import { writeFile } from 'node:fs/promises';

const DATA_DRAGON_URL = 'https://ddragon.leagueoflegends.com';
const CATALOG_FILE = new URL('../public/champion_backgrounds.json', import.meta.url);
const SIMULTANEOUS_CHECKS = 24;
const MAXIMUM_ATTEMPTS = 4;
// Some images of this champion are saved with an older spelling.
const OLD_IMAGE_NAMES = { Fiddlesticks: 'FiddleSticks' };

async function fetchWithRetries(tUrl, oOptions) {
  for (let nAttempt = 1; ; nAttempt++) {
    try {
      return await fetch(tUrl, oOptions);
    } catch (eNetwork) {
      if (nAttempt === MAXIMUM_ATTEMPTS) throw eNetwork;
      await new Promise((resolveWait) => setTimeout(resolveWait, nAttempt * 500));
    }
  }
}

async function requestJson(tPath) {
  const oResponse = await fetchWithRetries(`${DATA_DRAGON_URL}${tPath}`);
  if (!oResponse.ok) throw new Error(`${tPath} answered ${oResponse.status}`);
  return oResponse.json();
}

// 403 and 404 mean "there is no such image". Anything else is a failure, not an answer.
async function doesImageExist(tFolder, tImageName) {
  const tUrl = `${DATA_DRAGON_URL}/cdn/img/champion/${tFolder}/${tImageName}.jpg`;
  const { status } = await fetchWithRetries(tUrl, { method: 'HEAD' });
  if (status !== 200 && status !== 403 && status !== 404) {
    throw new Error(`${tUrl} answered ${status}`);
  }
  return status === 200;
}

async function createBackground(tChampionId, nSkinNumber, mNames) {
  const aPossibleIds = [tChampionId, OLD_IMAGE_NAMES[tChampionId]].filter(Boolean);
  for (const tPossibleId of aPossibleIds) {
    const tImageName = `${tPossibleId}_${nSkinNumber}`;
    if (!(await doesImageExist('splash', tImageName))) continue;
    const hasThumbnail = await doesImageExist('tiles', tImageName);
    return { championId: tChampionId, imageName: tImageName, hasThumbnail, names: mNames };
  }
  console.warn(`Skipped, it has no image: ${mNames.en}`);
  return null;
}

const [tLatestVersion] = await requestJson('/api/versions.json');
const [mSpanish, mEnglish, mJapanese] = await Promise.all(
  ['es_MX', 'en_US', 'ja_JP'].map(
    async (tLocale) =>
      (await requestJson(`/cdn/${tLatestVersion}/data/${tLocale}/championFull.json`)).data,
  ),
);

// The first skin of every champion is called "default": the champion's name says more.
function getSkinName(oChampion, nSkinNumber) {
  if (nSkinNumber === 0) return oChampion.name;
  return oChampion.skins.find((oSkin) => oSkin.num === nSkinNumber)?.name;
}

// parentSkin marks color variants, which have no image of their own.
const aSkins = Object.values(mEnglish).flatMap(({ id, skins }) =>
  skins
    .filter((oSkin) => oSkin.parentSkin === undefined)
    .map(({ num }) => {
      const tEnglishName = getSkinName(mEnglish[id], num);
      return {
        championId: id,
        skinNumber: num,
        names: {
          es: getSkinName(mSpanish[id], num) ?? tEnglishName,
          en: tEnglishName,
          ja: getSkinName(mJapanese[id], num) ?? tEnglishName,
        },
      };
    }),
);

const aBackgrounds = new Array(aSkins.length);
let nNextIndex = 0;
async function checkPendingSkins() {
  while (nNextIndex < aSkins.length) {
    const nIndex = nNextIndex++;
    const { championId, skinNumber, names } = aSkins[nIndex];
    aBackgrounds[nIndex] = await createBackground(championId, skinNumber, names);
  }
}
await Promise.all(Array.from({ length: SIMULTANEOUS_CHECKS }, checkPendingSkins));

const aAvailableBackgrounds = aBackgrounds.filter(Boolean);
await writeFile(CATALOG_FILE, JSON.stringify(aAvailableBackgrounds));
console.log(`${aAvailableBackgrounds.length} backgrounds ready (version ${tLatestVersion}).`);
