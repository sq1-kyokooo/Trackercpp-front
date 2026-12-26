// Downloads every champion portrait and rebuilds the champion list, from Riot's Data Dragon.
// Run it when Riot releases a champion:  npm run download-champion-images
import { access, mkdir, writeFile } from 'node:fs/promises';

const DATA_DRAGON_URL = 'https://ddragon.leagueoflegends.com';
const PORTRAITS_FOLDER = new URL('../public/champion_portraits/', import.meta.url);
const CATALOG_FILE = new URL('../src/app/Champion_Gallery/champion-catalog.json', import.meta.url);
const SIMULTANEOUS_DOWNLOADS = 12;

async function requestSuccessfully(tUrl) {
  const oResponse = await fetch(tUrl);
  if (!oResponse.ok) throw new Error(`${tUrl} answered ${oResponse.status}`);
  return oResponse;
}

async function requestChampionNames(tVersion, tLocale) {
  const oResponse = await requestSuccessfully(
    `${DATA_DRAGON_URL}/cdn/${tVersion}/data/${tLocale}/champion.json`,
  );
  const { data } = await oResponse.json();
  return Object.fromEntries(Object.values(data).map(({ id, name }) => [id, name]));
}

async function isFileAlreadySaved(oFileUrl) {
  return access(oFileUrl).then(
    () => true,
    () => false,
  );
}

async function downloadPortraitIfMissing(tVersion, tChampionId) {
  const oFileUrl = new URL(`${tChampionId}.png`, PORTRAITS_FOLDER);
  if (await isFileAlreadySaved(oFileUrl)) return;
  const oResponse = await requestSuccessfully(
    `${DATA_DRAGON_URL}/cdn/${tVersion}/img/champion/${tChampionId}.png`,
  );
  await writeFile(oFileUrl, Buffer.from(await oResponse.arrayBuffer()));
}

const [tLatestVersion] = await (
  await requestSuccessfully(`${DATA_DRAGON_URL}/api/versions.json`)
).json();
const [mSpanish, mEnglish, mJapanese] = await Promise.all(
  ['es_MX', 'en_US', 'ja_JP'].map((tLocale) => requestChampionNames(tLatestVersion, tLocale)),
);
const aChampions = Object.keys(mEnglish).map((tId) => ({
  id: tId,
  names: { es: mSpanish[tId], en: mEnglish[tId], ja: mJapanese[tId] },
}));

await mkdir(PORTRAITS_FOLDER, { recursive: true });
for (let nStart = 0; nStart < aChampions.length; nStart += SIMULTANEOUS_DOWNLOADS) {
  const aGroup = aChampions.slice(nStart, nStart + SIMULTANEOUS_DOWNLOADS);
  await Promise.all(aGroup.map(({ id }) => downloadPortraitIfMissing(tLatestVersion, id)));
}
await writeFile(CATALOG_FILE, `${JSON.stringify(aChampions, null, 2)}\n`);
console.log(`${aChampions.length} champions ready (version ${tLatestVersion}).`);
