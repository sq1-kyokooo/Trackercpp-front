import type { AppTexts } from './app-texts.model';

export const ENGLISH_TEXTS: AppTexts = {
  localeCode: 'en-US',
  detailSeparator: ', ',

  pageTitles: {
    trends: 'Trends',
    matches: 'Matches',
    matchDetail: 'Match details',
    players: 'Players',
    settings: 'Settings',
    howItWorks: 'How does it work?',
  },

  shell: {
    sections: 'Sections',
    activePlayer: 'Active player',
    language: 'Language',
    sampleNoticeStart: 'You are looking at made-up matches.',
    sampleNoticeLink: 'Search your Riot ID',
    sampleNoticeEnd: 'to use your own.',
    legalNote:
      "Lol Traker isn't endorsed by Riot Games and doesn't reflect its views or opinions. League of Legends and its images are property of Riot Games, Inc.",
  },

  common: {
    cancel: 'Cancel',
    trySampleData: 'Try it with sample data',
    samplePlayerName: 'Sample player',
    win: 'Victory',
    loss: 'Defeat',
    remake: 'Remake',
    unknownChampion: 'Unknown champion',
    describeResultWithChampion: (tResult, tChampion) => `${tResult} with ${tChampion}`,
  },

  playerSearch: {
    riotId: 'Riot ID',
    placeholder: 'Name#NA1',
    search: 'Search and save',
    searching: 'Searching...',
    invalidRiotId: 'Type the name and the tag separated by #, for example Name#NA1.',
  },

  savedPlayers: {
    savedHere: 'Saved in this browser',
    active: 'Active',
    use: 'Use',
    remove: 'Remove',
    confirmRemove: 'Remove player and matches',
    nobodySaved: 'No saved players yet.',
    countSavedMatches: (nCount) => (nCount === 1 ? '1 saved match' : `${nCount} saved matches`),
  },

  settings: {
    theme: 'Theme',
    themeSystem: 'Same as system',
    themeLight: 'Light',
    themeDark: 'Dark',
    region: 'Region',
    regionNames: { americas: 'Americas', asia: 'Asia', europe: 'Europe' },
    regionHelp:
      'The region is used when searching a player and is saved with them. Americas: LAN, LAS, NA and BR. Asia: KR and JP. Europe: EUW, EUNE, TR and RU.',
    recentMatchCount: 'Recent matches',
    baselineMatchCount: 'Matches in your usual level',
    comparisonHelp:
      'Recent matches are compared with the ones you played just before, which are your usual level.',
    updateInterval: 'Update interval',
    updateIntervalHelp: (nShortest, nLongest) =>
      `In seconds. While it is open, the program will ask for your new matches automatically, with a minimum of ${nShortest} seconds and a maximum of ${nLongest} (1 hour). If you leave it empty or at 0, you will have to update them by hand.`,
    browserData: 'Data in this browser',
    browserDataHelp:
      'These settings are saved only here. The backend has its own copy of the players and matches on disk, which is not deleted from here.',
    loadSampleData: 'Load sample data',
    deleteEverything: 'Delete everything',
    confirmDeleteEverything: 'Delete players, matches and settings',
  },

  apiKey: {
    title: 'Enter your API key',
    help: 'Riot gives you a free key with your account. Development keys expire every 24 hours: when that happens, copy the new one and paste it here. It is saved on this computer, not in the browser.',
    save: 'Save key',
    openPortal: 'Get a key from Riot',
    renew: 'Change the API key',
    notAKey: 'That does not look like a Riot API key: they start with RGAPI-.',
    saving: 'Saving the key...',
    trying: 'Key saved. Trying it with your matches... It can take half a minute.',
    saved: 'Key saved.',
    savedNotTried: 'Key saved. It will be tried when you search for a player.',
    works: 'The key works.',
    backendOutdated:
      'The backend that is running cannot change the key. Build it again, restart it and try once more.',
    joinSentences: (tFirst, tSecond) => `${tFirst} ${tSecond}`,
  },

  font: {
    title: 'Font',
    help: 'Each option changes the lettering of the whole app, in all three languages.',
    names: {
      classic: 'Classic',
      fantasy: 'Fantasy',
      tech: 'Technical',
      rounded: 'Rounded',
      pixel: 'Pixels',
      manga: 'Manga',
    },
  },

  background: {
    title: 'Background',
    help: 'Choose a color, your own image, or the one of any champion or skin.',
    solidColor: 'Solid color',
    customColor: 'Another color',
    ownImage: 'Your own image',
    uploadImage: 'Upload image',
    changeImage: 'Change image',
    championImage: 'Champion image',
    remove: 'Remove background',
    search: 'Search a champion or skin',
    searchPlaceholder: 'Ahri, Star Guardian...',
    allChampions: 'All champions',
    catalogFailed: 'The list of backgrounds could not be loaded. Reload the page.',
    describeCount: (nCount) => (nCount === 1 ? '1 background' : `${nCount} backgrounds`),
  },
  panelFrame: {
    title: 'Panel borders',
    help: 'Upload a transparent PNG that contains only the borders. Corners keep their shape and the sides stretch to the size of each panel.',
    upload: 'Upload borders',
    change: 'Change borders',
    remove: 'Remove borders',
    size: 'Border size',
    notPng: 'The borders must be a PNG file.',
    isEmpty: 'The PNG has nothing drawn on it.',
    isCenterFilled: 'The center of the PNG must be transparent: it can only contain the borders.',
  },

  filters: { queue: 'Queue', position: 'Position', all: 'All' },

  queues: {
    400: 'Normal (draft)',
    420: 'Ranked solo/duo',
    430: 'Normal (blind)',
    440: 'Ranked flex',
    450: 'ARAM',
    480: 'Swiftplay',
    490: 'Quickplay',
    700: 'Clash',
    1700: 'Arena',
  },
  nameUnknownQueue: (nQueueId) => `Queue ${nQueueId}`,

  positions: {
    TOP: 'Top',
    JUNGLE: 'Jungle',
    MIDDLE: 'Mid',
    BOTTOM: 'Bot',
    UTILITY: 'Support',
  },
  unknownPosition: 'No position',

  update: {
    updateMatches: 'Update matches',
    searchingNew: 'Looking for new matches... The first time can take half a minute.',
    describeSavedCount: (nCount) => {
      if (nCount === 0) return 'No new matches.';
      return nCount === 1 ? '1 new match saved.' : `${nCount} new matches saved.`;
    },
  },

  history: {
    noMatches: 'This player has no saved matches. Get them with "Update matches".',
    creepScorePerMinute: 'CS/min',
    describeRecord: (nWins, nLosses, nWinPercent) =>
      `${nWins} ${nWins === 1 ? 'win' : 'wins'} and ${nLosses} ${nLosses === 1 ? 'loss' : 'losses'} (${nWinPercent}%)`,
    showMore: (nHiddenCount) => `Show more (${nHiddenCount})`,
  },

  matchExport: {
    exportAll: (nCount) => `Export all to Excel (${nCount})`,
    describeRows: (nCount) =>
      `Each row is one match of this player, from newest to oldest. Total: ${nCount}. To average several matches, add up their totals and divide only once: do not average the metrics.`,
    matchesSheet: 'Matches',
    guideSheet: 'Guide',
    guideTopic: 'Data',
    guideMeaning: 'Meaning',
    player: 'Player',
    matchId: 'Match ID',
    duration: 'Duration (min)',
    kills: 'Kills',
    deaths: 'Deaths',
    assists: 'Assists',
    meanings: {
      matchId: "Riot's identifier of the match.",
      date: "Start of the match, in the player's local time.",
      result:
        'Result for the player. "Remake" is a match shorter than 5 minutes: it does not count for averages and its metrics are empty.',
      champion: 'Champion the player used.',
      position: "The player's position in the team.",
      queue: 'Type of match. It is best to compare only matches of the same queue and position.',
      duration: 'Duration in minutes, with decimals: 30.5 is 30 minutes and 30 seconds.',
      kills: 'Kills by the player.',
      deaths: 'Deaths of the player.',
      assists: 'Assists by the player.',
      creepScore: 'Minions and neutral monsters killed.',
      gold: 'Total gold earned.',
      damage: 'Total damage dealt to champions.',
      visionScore: 'Vision score calculated by Riot.',
      wardsPlaced: 'Wards the player placed.',
      wardsKilled: 'Enemy wards the player destroyed.',
      itemsBought: 'Number of items bought, including components and consumables.',
      creepScorePerMinute: 'CS divided by the duration. Higher is better.',
      goldPerMinute: 'Gold divided by the duration. Higher is better.',
      damagePerMinute: 'Damage to champions divided by the duration. Higher is better.',
      visionPerMinute: 'Vision score divided by the duration. Higher is better.',
      killDeathAssistRatio:
        '(Kills + assists) / deaths. Without deaths, it is divided by 1. Higher is better.',
      deathsPerTenMinutes: 'Deaths for every 10 minutes of the match. Lower is better.',
    },
  },

  detail: {
    back: 'Back to matches',
    comparison: 'Compared with your average',
    metric: 'Metric',
    thisMatch: 'This match',
    yourAverage: 'Your average',
    describeComparedCount: (nCount) =>
      nCount === 0
        ? 'There are no other saved matches in the same queue and position.'
        : `Average of your other saved matches in the same queue and position: ${nCount}.`,
    totals: 'Totals',
    killsDeathsAssists: 'Kills, deaths and assists',
    creepScore: 'CS',
    gold: 'Gold',
    damage: 'Damage',
    visionScore: 'Vision score',
    wardsPlaced: 'Wards placed',
    wardsKilled: 'Wards destroyed',
    itemsBought: 'Items bought',
    notFound: 'This match is not saved for the active player.',
  },

  trends: {
    welcomeTitle: 'Are you playing better or worse than usual?',
    welcomeHelp: 'Search your Riot ID to compare your latest matches with the ones before.',
    noMatchesTitle: 'No saved matches yet',
    noMatchesHelp: 'Download them to calculate your trends.',
    tooFewTitle: 'Not enough matches to compare',
    describeMissing: (nMissing) =>
      `With these filters you need ${nMissing} more. Choose another queue or position, or play a few more.`,
    recentMatchesLabel: 'Recent matches, from newest to oldest',
    compareWindows: (nRecent, nBaseline) => `Last ${nRecent} against the previous ${nBaseline}`,
    describeProgressTitle: (tMetric) => `Your progress: ${tMetric}`,
    describeProgressMissing: (nNeeded) =>
      `Once you have ${nNeeded} matches with these filters, you will see here how much you changed since the first ones.`,
  },

  interpretation: {
    describeMainChange: (tChange, nMatches) => `${tChange} in your last ${nMatches} matches`,
    everythingUsual: (nMatches) => `Your last ${nMatches} matches are at your usual level`,
    describeOthers: (tNames, bNameCount, isBetter, isSameDirection) =>
      `${isSameDirection ? 'Also' : 'On the other hand,'} ${isBetter ? 'better' : 'worse'}: ${tNames}.`,
    restIsUsual: 'The rest of your metrics are within your normal variation.',
    describeWins: (nWins, nMatches, nUsualPercent) =>
      `You won ${nWins} of ${nMatches}; before, you were winning ${nUsualPercent}%.`,
  },

  progress: {
    describeChange: (nCount, tFirst, tLast, tChange, tVerdict) =>
      `In your first ${nCount} saved matches you averaged ${tFirst}. In the last ${nCount}, ${tLast} (${tChange}). ${tVerdict}`,
    better: 'It is a clear improvement.',
    worse: 'You clearly got worse.',
    usual: 'That change can be due to luck.',
  },

  howItWorks: {
    intro: (tFilters) =>
      `Every calculation in the app, step by step and with your own matches: ${tFilters}.`,
    introSample:
      'There are not enough matches of yours with these filters yet. Meanwhile, the examples use invented matches.',
    exampleMetric: 'Metric in the examples',
    showNumbers: 'See the numbers',

    selectionTitle: '1. Which matches are compared',
    selectionHelp:
      'Only similar matches are compared: same queue and same position. Remakes do not count, because they last less than 5 minutes. The latest are the recent ones, and those you played just before are your usual level.',
    savedMatches: 'Saved matches',
    similarMatches: 'In that queue and position',
    validMatches: 'Without remakes',
    recentMatches: 'Recent',
    baselineMatches: 'Usual level',

    oneMatchTitle: '2. The value of one match',
    oneMatchHelp:
      'A total on its own is misleading: 200 CS is a lot in 20 minutes and little in 40. That is why every total is divided. This is the calculation with your latest match.',
    units: {
      creepScorePerMinute: { amount: 'CS', divisor: 'minutes' },
      goldPerMinute: { amount: 'gold', divisor: 'minutes' },
      damagePerMinute: { amount: 'damage', divisor: 'minutes' },
      visionPerMinute: { amount: 'vision points', divisor: 'minutes' },
      killDeathAssistRatio: { amount: 'kills and assists', divisor: 'deaths' },
      deathsPerTenMinutes: { amount: 'deaths', divisor: 'blocks of 10 minutes' },
    },

    averageTitle: '3. The average of several matches',
    averageHelp:
      'The totals of all the matches are added up and divided only once. This way a long match weighs more than a short one, and a short, strange one barely moves the result.',
    describeAverage: (nCount) => `Your ${nCount} recent matches together:`,
    describeSimpleAverage: (tSimple, tReal) =>
      `Averaging the values one by one would give ${tSimple} instead of ${tReal}.`,
    averageChart: 'Each bar is a recent match. The vertical line is the average.',

    rangeTitle: '4. How much your matches vary',
    describeRange: (nCount, tLow, tHigh) =>
      `Nobody always plays the same. Each dot is one of the ${nCount} matches in your usual level. The middle half is between ${tLow} and ${tHigh}: that is the shaded band. The line is your average.`,

    luckTitle: '5. Real change or luck?',
    describeShuffles: (nRecent, nTotal, tShuffles) =>
      `The app puts those ${nTotal} matches together, shuffles them and picks ${nRecent} at random, as if they were the recent ones. It repeats this ${tShuffles} times and writes down how much the average changes each time. As the order is random, those changes are pure luck.`,
    luckChart:
      'How much the average changed in the shuffles. A taller bar is a more frequent change.',
    luckZone: '95% of the shuffles',
    yourChange: 'Your change',
    shuffleCount: 'Shuffles',
    describeLuck: (tUsual, tChange) =>
      `In 95% of the shuffles, the change was no larger than ${tUsual}. Yours is ${tChange}.`,
    luckVerdicts: {
      usual: 'Luck alone can produce it, so the app says it is as usual.',
      better: 'Luck alone almost never gets there, so the app says you improved.',
      worse: 'Luck alone almost never gets there, so the app says you got worse.',
    },
    luckLimit:
      'It is not infallible. If nothing changed, a metric passes that limit by luck 1 in 20 times, and some of the six, about 1 in 4. If you look after every match, sooner or later you will see a false alert. And if several matches in a row are alike, for example because you played tired, false alerts increase.',

    progressTitle: '6. Your progress',
    describeProgress: (nCount) =>
      `Each point of the line is the average of that match and the ${nCount - 1} before it. With every new match, the oldest one leaves. This shows where you are heading, without the jumps from one match to the next.`,

    precisionTitle: '7. How much you can trust each metric',
    precisionHelp:
      'The bar is the margin of luck: the app only announces larger changes. A short bar is a stable metric. If your level changes by exactly that much, the app will notice it about half of the time, so "as usual" does not prove that nothing changed. In metrics with a long bar, the announced change usually looks larger than it is.',

    adviceTitle: '8. How to get more reliable data',
    adviceNow: 'With your current matches',
    adviceAlways: 'Always',
    adviceNothing: 'Your matches are in good shape for comparing. There is nothing to fix.',
    advice: {
      compareMore: (nRecent) =>
        `You compare ${nRecent} recent matches. With 10, smaller changes can be noticed. Change it in Settings, under "Recent matches".`,
      widenBaseline: (nBaseline) =>
        `Your usual level uses ${nBaseline} matches, although you have more saved. With 20 or more it is steadier. Change it in Settings.`,
      playMore: (nBaseline) =>
        `Your usual level comes from only ${nBaseline} matches. It will be steadier once you reach 20 with these filters.`,
      chooseQueue: 'You are mixing queues. Choose only one: each is played differently.',
      choosePosition:
        'You are mixing positions. Choose only one: a support and a mid laner do not have the same CS.',
      newChampions: (nMatches, nRecent) =>
        `In ${nMatches} of your ${nRecent} recent matches you used champions that are not in your usual level. The change may come from the champion and not from how you play.`,
      oldBaseline: (nDays) =>
        `Your usual level includes matches from ${nDays} days ago. Patches may have changed the game since then.`,
    },
    generalAdvice: {
      updateOften:
        'Update often. Each time, at most the last 50 matches are downloaded: if you play more between updates, the ones in the middle are lost.',
      waitForMore:
        'Do not judge by a single match or a single alert. If the change is still there once all the recent matches are new, it is much more believable.',
      changeOneThing:
        'To find out whether something works for you, change one thing at a time and keep the same queue, position and champions.',
    },
  },

  charts: {
    metric: 'Metric',
    before: 'Before',
    now: 'Now',
    better: 'Better',
    worse: 'Worse',
    usual: 'As usual',
    change: 'Change',
    noBaseline: 'No baseline',
    formatPercent: (tSignedNumber) => `${tSignedNumber}%`,
    changeHelp:
      'The shaded area is how much your average can change by pure luck. Choose a metric to see its progress.',
    describeRollingAverage: (nCount) => `Average of ${nCount} matches`,
    middleHalf: 'Middle half of your usual level',
    recent: 'Recent',
    describeUsualAverage: (tValue) => `Usual average ${tValue}`,
    describeForScreenReader: (tMetric) =>
      `${tMetric} in each match. Use the arrow keys to go through them.`,
    showAsTable: 'View as table',
    date: 'Date',
    result: 'Result',
    champion: 'Champion',
  },

  metrics: {
    creepScorePerMinute: {
      name: 'CS per minute',
      describeRise: (nPercent) => `Your CS per minute rose ${nPercent}%`,
      describeFall: (nPercent) => `Your CS per minute fell ${nPercent}%`,
      advice: 'Check the waves you lose when roaming or recalling.',
    },
    goldPerMinute: {
      name: 'Gold per minute',
      describeRise: (nPercent) => `Your gold per minute rose ${nPercent}%`,
      describeFall: (nPercent) => `Your gold per minute fell ${nPercent}%`,
      advice: 'It usually follows CS and towers: look at those two first.',
    },
    damagePerMinute: {
      name: 'Damage per minute',
      describeRise: (nPercent) => `Your damage per minute rose ${nPercent}%`,
      describeFall: (nPercent) => `Your damage per minute fell ${nPercent}%`,
      advice: 'Check whether you arrive late to fights or buy less damage.',
    },
    visionPerMinute: {
      name: 'Vision per minute',
      describeRise: (nPercent) => `Your vision per minute rose ${nPercent}%`,
      describeFall: (nPercent) => `Your vision per minute fell ${nPercent}%`,
      advice: 'Buy a control ward every time you go back to base.',
    },
    killDeathAssistRatio: {
      name: 'KDA',
      describeRise: (nPercent) => `Your KDA rose ${nPercent}%`,
      describeFall: (nPercent) => `Your KDA fell ${nPercent}%`,
      advice: 'See whether your assists went down or your deaths went up.',
    },
    deathsPerTenMinutes: {
      name: 'Deaths per 10 min',
      describeRise: (nPercent) => `Your deaths per 10 minutes rose ${nPercent}%`,
      describeFall: (nPercent) => `Your deaths per 10 minutes fell ${nPercent}%`,
      advice: 'Review the deaths with no vision nearby: they are the easiest to avoid.',
    },
  },

  errors: {
    fontFailed: 'That font could not be loaded. Reload the page and try again.',
    excelFileFailed: 'The Excel file could not be created. Reload the page and try again.',
    unreadableImage: 'The image could not be read. Try a PNG, JPG or WebP.',
    imageTooLarge: 'The image is too heavy, even when reduced. Try another one.',
    endpointNotDefined:
      'The backend does not have this endpoint yet. When it exists, write its path in api-endpoints.config.ts.',
    unexpectedResponse: (tDetail) => `The backend answered something unexpected. ${tDetail}`,
    playerDataMissing: 'Name, TagLine or Puuid is missing in the response.',
    playerMatchesExpected: "The player's matches were expected.",
    matchDataInvalid: (tKeys) => `Missing or invalid match data: ${tKeys}.`,
    unexpectedAppError: 'An unexpected error happened in the app.',
    backendUnreachable: 'The backend is not responding. Check that it is running on port 8080.',
    notJson: 'The backend answered something that is not JSON.',
    missingParameters: 'The request was refused: its data is missing or not valid.',
    apiKeyRejected:
      'Riot rejected the API key. Development keys expire every 24 hours: paste a new one in Settings.',
    notFound: 'Riot could not find it. Check the name and the tag.',
    rateLimited: "Riot's request limit was reached. Wait two minutes and try again.",
    riotUnreachable:
      'The backend works, but it could not reach Riot. Check your internet connection.',
    otherStatus: (nStatus) => `The backend answered with error ${nStatus}.`,
    storageDamaged: 'Some saved data was damaged and could not be read.',
    storageFull: 'Could not save in the browser: its storage is full or blocked.',
  },
};
