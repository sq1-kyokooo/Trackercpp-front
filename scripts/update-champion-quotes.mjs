// Rebuilds public/champion_quotes.json: official lines of every champion in the three languages.
// Run it when Riot releases a champion:  npm run update-champion-quotes
// Sources, all published by Riot: the Universe biographies, the Legends of Runeterra cards and the
// game texts, read through CommunityDragon: Arena hosts, bots and loading screen tips.
import { readFile, writeFile } from 'node:fs/promises';

const UNIVERSE_URL = 'https://universe-meeps.leagueoflegends.com/v1';
const RUNETERRA_URL = 'https://dd.b.pvp.net/latest';
const RUNETERRA_SETS = ['1', '2', '3', '4', '5', '6', '6cde', '7', '7b', '8', '9'];
const GAME_TEXTS_URL = 'https://raw.communitydragon.org/latest/game';
const LOCALES = { es: 'es_mx', en: 'en_us', ja: 'ja_jp' };
const LANGUAGES = Object.keys(LOCALES);
const CHAMPION_CATALOG = new URL(
  '../src/app/Champion_Gallery/champion-catalog.json',
  import.meta.url,
);
const QUOTES_FILE = new URL('../public/champion_quotes.json', import.meta.url);
// Champions whose Universe page is not called like their ID.
const UNIVERSE_NAMES = { Renata: 'renataglasc' };
const MAXIMUM_LENGTH = 170; // Longer ones do not fit well in the banner
const MAXIMUM_ATTEMPTS = 4;
const SIMULTANEOUS_REQUESTS = 12;

async function requestJson(tUrl, isOptional = false) {
  for (let nAttempt = 1; ; nAttempt++) {
    try {
      const oResponse = await fetch(tUrl);
      if (isOptional && (oResponse.status === 403 || oResponse.status === 404)) return null;
      if (!oResponse.ok) throw new Error(`${tUrl} answered ${oResponse.status}`);
      return await oResponse.json();
    } catch (eRequest) {
      if (nAttempt === MAXIMUM_ATTEMPTS) throw eRequest;
      await new Promise((resolveWait) => setTimeout(resolveWait, nAttempt * 500));
    }
  }
}

// { es, en, ja }, each one with the result for that language.
async function requestInEveryLanguage(buildRequest) {
  const aResults = await Promise.all(
    LANGUAGES.map((tLanguage) => buildRequest(LOCALES[tLanguage])),
  );
  return Object.fromEntries(LANGUAGES.map((tLanguage, nIndex) => [tLanguage, aResults[nIndex]]));
}

const simplifyName = (tName) => tName.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

function removeMarkup(tText) {
  return (tText ?? '')
    .replace(/&#x([0-9a-f]+);/gi, (_, tCode) => String.fromCodePoint(parseInt(tCode, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/['‘’]{2}/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

// Splits '"Text." - Author'. Returns null when the text is not exactly one quote.
function readQuote(tRawText) {
  const tText = removeMarkup(tRawText);
  const aParts =
    /^["“”«]([^"“”«»]+)["“”»]\.?\s*(?:[-–—―~]+\s*(.+))?$/u.exec(tText) ??
    /^「([^「」]+)」。?\s*(?:[-–—―ー─~]*\s*(.+))?$/u.exec(tText);
  return aParts && { text: aParts[1].trim(), author: aParts[2]?.trim() ?? null };
}

// For texts known to be a quote, whatever marks surround it. Two speakers are joined with a dash.
function removeQuoteMarks(tRawText) {
  return removeMarkup(tRawText)
    .replace(/[”"」]\s*[“"「]/g, ' - ')
    .replace(/^["“”«「'‘]+|["”»」'’]+\.?$/g, '')
    .trim();
}

// Squada One does not have these characters.
function adaptToFont(tText) {
  return tText
    .replace(/…/g, '...')
    .replace(/\s*[—―]\s*/g, ' - ')
    .replace(/[–−]/g, '-')
    .replace(/[“”«»]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\u00a0/g, ' ');
}

const aChampions = JSON.parse(await readFile(CHAMPION_CATALOG, 'utf8'));
const mChampionIds = new Map(
  aChampions.flatMap(({ id, names }) => [
    [simplifyName(names.en), id],
    [simplifyName(id), id],
  ]),
);
const mQuotes = new Map(aChampions.map(({ id }) => [id, []]));

// mAuthors only when the speaker is not the champion.
function saveQuote(tChampionId, mTexts, mAuthors) {
  const aTexts = LANGUAGES.map((tLanguage) => mTexts[tLanguage]?.trim());
  if (aTexts.some((tText) => !tText || tText.length > MAXIMUM_LENGTH)) return;
  const [es, en, ja] = [adaptToFont(aTexts[0]), adaptToFont(aTexts[1]), aTexts[2]];
  const aSaved = mQuotes.get(tChampionId);
  if (!aSaved.some((oQuote) => oQuote.en === en)) {
    aSaved.push({ es, en, ja, ...(mAuthors && { author: mAuthors }) });
  }
}

const mapLanguages = (readLanguage) =>
  Object.fromEntries(LANGUAGES.map((tLanguage) => [tLanguage, readLanguage(tLanguage)]));

// Kept apart: said by somebody else about the champion, for those without words of their own.
const mQuotesAboutChampion = new Map();

async function readUniverse({ id, names }) {
  const mBiographies = await requestInEveryLanguage(async (tLocale) => {
    const tUrl = `${UNIVERSE_URL}/${tLocale}/champions/${UNIVERSE_NAMES[id] ?? id.toLowerCase()}/index.json`;
    return (await requestJson(tUrl, true))?.champion?.biography;
  });
  const mTexts = mapLanguages((tLanguage) => removeQuoteMarks(mBiographies[tLanguage]?.quote));
  const mAuthors = mapLanguages((tLanguage) =>
    removeMarkup(mBiographies[tLanguage]?.['quote-author']),
  );
  const tAuthor = simplifyName(mAuthors.en);
  if (tAuthor === '' || tAuthor.includes(simplifyName(names.en).slice(0, 4))) {
    saveQuote(id, mTexts);
  } else {
    mQuotesAboutChampion.set(id, { mTexts, mAuthors });
  }
}

async function readRuneterraSet(tSet) {
  const mCards = await requestInEveryLanguage(async (tLocale) => {
    const aCards = await requestJson(
      `${RUNETERRA_URL}/set${tSet}/${tLocale}/data/set${tSet}-${tLocale}.json`,
    );
    return new Map(aCards.map((oCard) => [oCard.cardCode, oCard]));
  });
  for (const [tCode, { name, flavorText, type, rarityRef, supertype }] of mCards.en) {
    const oEnglish = readQuote(flavorText);
    if (!oEnglish) continue;
    const isChampionCard =
      type === 'Unit' && (rarityRef === 'Champion' || supertype === 'Champion');
    const tSpeaker = oEnglish.author ?? (isChampionCard ? name : '');
    const tChampionId = mChampionIds.get(simplifyName(tSpeaker));
    if (!tChampionId) continue;
    saveQuote(tChampionId, {
      en: oEnglish.text,
      es: readQuote(mCards.es.get(tCode)?.flavorText)?.text,
      ja: readQuote(mCards.ja.get(tCode)?.flavorText)?.text,
    });
  }
}

async function readGameTexts() {
  const mTexts = await requestInEveryLanguage(async (tLocale) => {
    const oFile = await requestJson(
      `${GAME_TEXTS_URL}/${tLocale}/data/menu/en_us/lol.stringtable.json`,
    );
    return oFile.entries ?? oFile;
  });
  for (const [tKey, tEnglish] of Object.entries(mTexts.en)) {
    // Lines with @...@ name the players of a match.
    if (typeof tEnglish !== 'string' || tEnglish.includes('@')) continue;
    if (/^game_startup_tip_\d+/.test(tKey)) {
      const tSpeaker = readQuote(tEnglish)?.author;
      const tSpeakerId = tSpeaker && mChampionIds.get(simplifyName(tSpeaker));
      if (tSpeakerId) {
        saveQuote(
          tSpeakerId,
          mapLanguages((tLanguage) => readQuote(mTexts[tLanguage][tKey])?.text),
        );
      }
      continue;
    }
    const aParts =
      /bark_text_([a-z]+)$/.exec(tKey) ??
      /^game_bot_([a-z]+)_(?:greeting|defeated|special)$/.exec(tKey);
    const tChampionId = aParts && mChampionIds.get(aParts[1]);
    if (!tChampionId) continue;
    saveQuote(
      tChampionId,
      mapLanguages((tLanguage) => removeQuoteMarks(mTexts[tLanguage][tKey])),
    );
  }
}

const aTasks = [
  readGameTexts,
  ...RUNETERRA_SETS.map((tSet) => () => readRuneterraSet(tSet)),
  ...aChampions.map((oChampion) => () => readUniverse(oChampion)),
];
await Promise.all(
  Array.from({ length: SIMULTANEOUS_REQUESTS }, async () => {
    while (aTasks.length > 0) await aTasks.shift()();
  }),
);

for (const [tChampionId, { mTexts, mAuthors }] of mQuotesAboutChampion) {
  if (mQuotes.get(tChampionId).length === 0) saveQuote(tChampionId, mTexts, mAuthors);
}
for (const aQuotes of mQuotes.values()) {
  aQuotes.sort((oFirst, oSecond) => (oFirst.en < oSecond.en ? -1 : 1));
}
await writeFile(QUOTES_FILE, JSON.stringify(Object.fromEntries(mQuotes)));
const aWithoutQuotes = [...mQuotes].filter(([, aQuotes]) => aQuotes.length === 0);
const nTotal = [...mQuotes.values()].reduce((nSum, aQuotes) => nSum + aQuotes.length, 0);
console.log(`${nTotal} quotes ready for ${mQuotes.size - aWithoutQuotes.length} champions.`);
if (aWithoutQuotes.length > 0) {
  console.warn(`Without quotes: ${aWithoutQuotes.map(([tId]) => tId).join(', ')}`);
}
