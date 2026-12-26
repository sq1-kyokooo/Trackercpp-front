// Spanish is the reference: AppTexts is taken from here, so a text missing in another
// language is a compile error. \u00a0 is a space that keeps the number and its % on the same line. The font Squada One has no '…', '–' or '−': use '...' and '-'.
export const SPANISH_TEXTS = {
  localeCode: 'es',
  detailSeparator: ', ',

  pageTitles: {
    trends: 'Tendencias',
    matches: 'Partidas',
    matchDetail: 'Detalle de partida',
    players: 'Jugadores',
    settings: 'Ajustes',
    howItWorks: '¿Cómo funciona?',
  },

  shell: {
    sections: 'Secciones',
    activePlayer: 'Jugador activo',
    language: 'Idioma',
    sampleNoticeStart: 'Estás viendo partidas inventadas.',
    sampleNoticeLink: 'Busca tu Riot ID',
    sampleNoticeEnd: 'para usar las tuyas.',
    legalNote:
      'Lol Traker no está avalado por Riot Games ni refleja sus opiniones. League of Legends y sus imágenes son propiedad de Riot Games, Inc.',
  },

  common: {
    cancel: 'Cancelar',
    trySampleData: 'Probar con datos de ejemplo',
    samplePlayerName: 'Jugador de ejemplo',
    win: 'Victoria',
    loss: 'Derrota',
    remake: 'Anulada',
    unknownChampion: 'Campeón sin dato',
    describeResultWithChampion: (tResult: string, tChampion: string) =>
      `${tResult} con ${tChampion}`,
  },

  playerSearch: {
    riotId: 'Riot ID',
    placeholder: 'Nombre#LAS',
    search: 'Buscar y guardar',
    searching: 'Buscando...',
    invalidRiotId: 'Escribe el nombre y el tag separados por #, por ejemplo Nombre#LAS.',
  },

  savedPlayers: {
    savedHere: 'Guardados en este navegador',
    active: 'Activo',
    use: 'Usar',
    remove: 'Eliminar',
    confirmRemove: 'Eliminar jugador y partidas',
    nobodySaved: 'Aún no hay jugadores guardados.',
    countSavedMatches: (nCount: number) =>
      nCount === 1 ? '1 partida guardada' : `${nCount} partidas guardadas`,
  },

  settings: {
    theme: 'Tema',
    themeSystem: 'Como el sistema',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    region: 'Región',
    regionNames: { americas: 'Américas', asia: 'Asia', europe: 'Europa' },
    regionHelp:
      'La región se usa al buscar un jugador y queda guardada con él. Américas: LAN, LAS, NA y BR. Asia: KR y JP. Europa: EUW, EUNE, TR y RU.',
    recentMatchCount: 'Partidas recientes',
    baselineMatchCount: 'Partidas de tu nivel habitual',
    comparisonHelp:
      'Las partidas recientes se comparan con las que jugaste justo antes, que son tu nivel habitual.',
    updateInterval: 'Intervalo de actualización',
    updateIntervalHelp: (nShortest: number, nLongest: number) =>
      `Medido en segundos. Mientras esté abierto, el programa pedirá tus partidas nuevas de manera automática, con un mínimo de ${nShortest} segundos y un máximo de ${nLongest} (1 hora). Si lo dejas vacío o en 0, deberás actualizarlas manualmente.`,
    browserData: 'Datos de este navegador',
    browserDataHelp:
      'Estos ajustes se guardan solo aquí. El backend tiene en el disco su propia copia de los jugadores y las partidas, que no se borra desde aquí.',
    loadSampleData: 'Cargar datos de ejemplo',
    deleteEverything: 'Borrar todo',
    confirmDeleteEverything: 'Borrar jugadores, partidas y ajustes',
  },

  apiKey: {
    title: 'Introduce tu API key',
    help: 'Riot da una clave gratis con tu cuenta. Las de desarrollo vencen cada 24 horas: cuando pase, copia la nueva y pégala aquí. Se guarda en este ordenador, no en el navegador.',
    save: 'Guardar clave',
    openPortal: 'Obtener una clave de Riot',
    renew: 'Cambiar la API key',
    notAKey: 'Eso no parece una API key de Riot: empiezan por RGAPI-.',
    saving: 'Guardando la clave...',
    trying: 'Clave guardada. Probándola con tus partidas... Puede tardar medio minuto.',
    saved: 'Clave guardada.',
    savedNotTried: 'Clave guardada. Se probará cuando busques a un jugador.',
    works: 'La clave funciona.',
    backendOutdated:
      'El backend que está abierto no permite cambiar la clave. Compílalo de nuevo, ábrelo otra vez y vuelve a intentarlo.',
    joinSentences: (tFirst: string, tSecond: string) => `${tFirst} ${tSecond}`,
  },

  font: {
    title: 'Fuente',
    help: 'Cada opción cambia la letra de toda la app, en los tres idiomas.',
    names: {
      classic: 'Clásica',
      fantasy: 'Fantasía',
      tech: 'Técnica',
      rounded: 'Redondeada',
      pixel: 'Píxeles',
      manga: 'Manga',
    },
  },

  background: {
    title: 'Fondo',
    help: 'Elige un color, una imagen tuya o la de cualquier campeón o skin.',
    solidColor: 'Color sólido',
    customColor: 'Otro color',
    ownImage: 'Imagen propia',
    uploadImage: 'Subir imagen',
    changeImage: 'Cambiar imagen',
    championImage: 'Imagen de campeón',
    remove: 'Quitar fondo',
    search: 'Buscar campeón o skin',
    searchPlaceholder: 'Ahri, Guardiana Estelar...',
    allChampions: 'Todos los campeones',
    catalogFailed: 'No se pudo cargar la lista de fondos. Recarga la página.',
    describeCount: (nCount: number) => (nCount === 1 ? '1 fondo' : `${nCount} fondos`),
  },
  panelFrame: {
    title: 'Bordes de los paneles',
    help: 'Sube un PNG transparente que solo tenga los bordes. Las esquinas mantienen su forma y los lados se estiran según el tamaño de cada panel.',
    upload: 'Subir bordes',
    change: 'Cambiar bordes',
    remove: 'Quitar bordes',
    size: 'Tamaño de los bordes',
    notPng: 'Los bordes deben ser un archivo PNG.',
    isEmpty: 'El PNG no tiene nada dibujado.',
    isCenterFilled: 'El centro del PNG debe ser transparente: solo puede tener los bordes.',
  },

  filters: { queue: 'Cola', position: 'Posición', all: 'Todas' },

  queues: {
    400: 'Normal (reclutamiento)',
    420: 'Clasificatoria solo/dúo',
    430: 'Normal (a ciegas)',
    440: 'Clasificatoria flexible',
    450: 'ARAM',
    480: 'Swiftplay',
    490: 'Partida rápida',
    700: 'Clash',
    1700: 'Arena',
  } as Record<number, string>,
  nameUnknownQueue: (nQueueId: number) => `Cola ${nQueueId}`,

  positions: {
    TOP: 'Superior',
    JUNGLE: 'Jungla',
    MIDDLE: 'Central',
    BOTTOM: 'Inferior',
    UTILITY: 'Soporte',
  } as Record<string, string>,
  unknownPosition: 'Sin posición',

  update: {
    updateMatches: 'Actualizar partidas',
    searchingNew: 'Buscando partidas nuevas... La primera vez puede tardar medio minuto.',
    describeSavedCount: (nCount: number) => {
      if (nCount === 0) return 'No hay partidas nuevas.';
      return nCount === 1
        ? 'Se guardó 1 partida nueva.'
        : `Se guardaron ${nCount} partidas nuevas.`;
    },
  },

  history: {
    noMatches: 'No hay partidas guardadas de este jugador. Tráelas con "Actualizar partidas".',
    creepScorePerMinute: 'CS/min',
    describeRecord: (nWins: number, nLosses: number, nWinPercent: number) =>
      `${nWins} ${nWins === 1 ? 'victoria' : 'victorias'} y ${nLosses} ${nLosses === 1 ? 'derrota' : 'derrotas'} (${nWinPercent}\u00a0%)`,
    showMore: (nHiddenCount: number) => `Mostrar más (${nHiddenCount})`,
  },

  matchExport: {
    exportAll: (nCount: number) => `Exportar todas a Excel (${nCount})`,
    describeRows: (nCount: number) =>
      `Cada fila es una partida de este jugador, de la más nueva a la más antigua. Total: ${nCount}. Para promediar varias partidas, suma sus totales y divide una sola vez: no promedies las métricas.`,
    matchesSheet: 'Partidas',
    guideSheet: 'Guía',
    guideTopic: 'Dato',
    guideMeaning: 'Significado',
    player: 'Jugador',
    matchId: 'ID de partida',
    duration: 'Duración (min)',
    kills: 'Asesinatos',
    deaths: 'Muertes',
    assists: 'Asistencias',
    meanings: {
      matchId: 'Identificador de la partida en Riot.',
      date: 'Inicio de la partida, en la hora local del jugador.',
      result:
        'Resultado del jugador. «Anulada» es una partida de menos de 5 minutos: no cuenta para los promedios y sus métricas están vacías.',
      champion: 'Campeón que usó el jugador.',
      position: 'Posición del jugador en el equipo.',
      queue: 'Tipo de partida. Conviene comparar solo partidas de la misma cola y posición.',
      duration: 'Duración en minutos, con decimales: 30.5 son 30 minutos y 30 segundos.',
      kills: 'Asesinatos del jugador.',
      deaths: 'Muertes del jugador.',
      assists: 'Asistencias del jugador.',
      creepScore: 'Súbditos y monstruos neutrales eliminados.',
      gold: 'Oro total obtenido.',
      damage: 'Daño total infligido a campeones.',
      visionScore: 'Puntuación de visión que calcula Riot.',
      wardsPlaced: 'Centinelas que colocó el jugador.',
      wardsKilled: 'Centinelas enemigos que destruyó el jugador.',
      itemsBought: 'Cantidad de objetos comprados, incluidos componentes y consumibles.',
      creepScorePerMinute: 'CS dividido por la duración. Más alto es mejor.',
      goldPerMinute: 'Oro dividido por la duración. Más alto es mejor.',
      damagePerMinute: 'Daño a campeones dividido por la duración. Más alto es mejor.',
      visionPerMinute: 'Puntuación de visión dividida por la duración. Más alto es mejor.',
      killDeathAssistRatio:
        '(Asesinatos + asistencias) / muertes. Sin muertes, se divide por 1. Más alto es mejor.',
      deathsPerTenMinutes: 'Muertes por cada 10 minutos de partida. Más bajo es mejor.',
    },
  },

  detail: {
    back: 'Volver a partidas',
    comparison: 'Comparada con tu promedio',
    metric: 'Métrica',
    thisMatch: 'Esta partida',
    yourAverage: 'Tu promedio',
    describeComparedCount: (nCount: number) =>
      nCount === 0
        ? 'No hay otras partidas guardadas en la misma cola y posición.'
        : `Promedio de tus otras partidas guardadas en la misma cola y posición: ${nCount}.`,
    totals: 'Totales',
    killsDeathsAssists: 'Asesinatos, muertes y asistencias',
    creepScore: 'CS',
    gold: 'Oro',
    damage: 'Daño',
    visionScore: 'Puntuación de visión',
    wardsPlaced: 'Centinelas colocados',
    wardsKilled: 'Centinelas destruidos',
    itemsBought: 'Objetos comprados',
    notFound: 'Esta partida no está guardada para el jugador activo.',
  },

  trends: {
    welcomeTitle: '¿Juegas mejor o peor que tu nivel habitual?',
    welcomeHelp: 'Busca tu Riot ID para comparar tus últimas partidas con las anteriores.',
    noMatchesTitle: 'Todavía no hay partidas guardadas',
    noMatchesHelp: 'Descárgalas para calcular tus tendencias.',
    tooFewTitle: 'Faltan partidas para comparar',
    describeMissing: (nMissing: number) =>
      `Con estos filtros faltan ${nMissing}. Elige otra cola o posición, o juega algunas más.`,
    recentMatchesLabel: 'Partidas recientes, de la más nueva a la más antigua',
    compareWindows: (nRecent: number, nBaseline: number) =>
      `Últimas ${nRecent} frente a las ${nBaseline} anteriores`,
    describeProgressTitle: (tMetric: string) => `Tu progreso: ${tMetric}`,
    describeProgressMissing: (nNeeded: number) =>
      `Cuando tengas ${nNeeded} partidas con estos filtros, aquí verás cuánto cambiaste desde las primeras.`,
  },

  interpretation: {
    describeMainChange: (tChange: string, nMatches: number) =>
      `${tChange} en tus últimas ${nMatches} partidas`,
    everythingUsual: (nMatches: number) =>
      `Tus últimas ${nMatches} partidas están en tu nivel habitual`,
    describeOthers: (
      tNames: string,
      nCount: number,
      isBetter: boolean,
      isSameDirection: boolean,
    ) => {
      const tVerb = isBetter ? 'mejor' : 'empeor';
      const tEnding = nCount === 1 ? 'ó' : 'aron';
      return `${isSameDirection ? 'También' : 'En cambio,'} ${tVerb}${tEnding}: ${tNames}.`;
    },
    restIsUsual: 'El resto de tus métricas está dentro de tu variación normal.',
    describeWins: (nWins: number, nMatches: number, nUsualPercent: number) =>
      `Ganaste ${nWins} de ${nMatches}; antes ganabas el ${nUsualPercent}\u00a0%.`,
  },

  progress: {
    describeChange: (
      nCount: number,
      tFirst: string,
      tLast: string,
      tChange: string,
      tVerdict: string,
    ) =>
      `En tus primeras ${nCount} partidas guardadas promediaste ${tFirst}. En las últimas ${nCount}, ${tLast} (${tChange}). ${tVerdict}`,
    better: 'Es una mejora clara.',
    worse: 'Es un empeoramiento claro.',
    usual: 'Es un cambio que puede deberse a la suerte.',
  },

  howItWorks: {
    intro: (tFilters: string) =>
      `Cada cálculo de la app, paso a paso y con tus propias partidas: ${tFilters}.`,
    introSample:
      'Aún no hay suficientes partidas tuyas con estos filtros. Mientras tanto, los ejemplos usan partidas inventadas.',
    exampleMetric: 'Métrica de los ejemplos',
    showNumbers: 'Ver los números',

    selectionTitle: '1. Qué partidas se comparan',
    selectionHelp:
      'Solo se comparan partidas parecidas: la misma cola y la misma posición. Las anuladas no cuentan, porque duran menos de 5 minutos. Las últimas son las recientes, y las que jugaste justo antes son tu nivel habitual.',
    savedMatches: 'Partidas guardadas',
    similarMatches: 'De esa cola y posición',
    validMatches: 'Sin las anuladas',
    recentMatches: 'Recientes',
    baselineMatches: 'Nivel habitual',

    oneMatchTitle: '2. El valor de una partida',
    oneMatchHelp:
      'Un total suelto engaña: 200 CS son muchos en 20 minutos y pocos en 40. Por eso cada total se divide. Este es el cálculo con tu última partida.',
    units: {
      creepScorePerMinute: { amount: 'CS', divisor: 'minutos' },
      goldPerMinute: { amount: 'de oro', divisor: 'minutos' },
      damagePerMinute: { amount: 'de daño', divisor: 'minutos' },
      visionPerMinute: { amount: 'puntos de visión', divisor: 'minutos' },
      killDeathAssistRatio: { amount: 'asesinatos y asistencias', divisor: 'muertes' },
      deathsPerTenMinutes: { amount: 'muertes', divisor: 'tramos de 10 minutos' },
    },

    averageTitle: '3. El promedio de varias partidas',
    averageHelp:
      'Se suman los totales de todas las partidas y se divide una sola vez. Así una partida larga pesa más que una corta, y una corta y extraña apenas mueve el resultado.',
    describeAverage: (nCount: number) => `Tus ${nCount} partidas recientes juntas:`,
    describeSimpleAverage: (tSimple: string, tReal: string) =>
      `Promediar los valores uno a uno daría ${tSimple} en lugar de ${tReal}.`,
    averageChart: 'Cada barra es una partida reciente. La línea vertical es el promedio.',

    rangeTitle: '4. Cuánto varían tus partidas',
    describeRange: (nCount: number, tLow: string, tHigh: string) =>
      `Nadie juega siempre igual. Cada punto es una de las ${nCount} partidas de tu nivel habitual. La mitad central está entre ${tLow} y ${tHigh}: es la franja sombreada. La línea es tu promedio.`,

    luckTitle: '5. ¿Cambio real o suerte?',
    describeShuffles: (nRecent: number, nTotal: number, tShuffles: string) =>
      `La app junta esas ${nTotal} partidas, las mezcla y elige ${nRecent} al azar, como si fueran las recientes. Lo repite ${tShuffles} veces y anota cuánto cambia el promedio en cada una. Como el orden es al azar, esos cambios son pura suerte.`,
    luckChart:
      'Cuánto cambió el promedio en las mezclas. Una barra más alta es un cambio más frecuente.',
    luckZone: '95\u00a0% de las mezclas',
    yourChange: 'Tu cambio',
    shuffleCount: 'Mezclas',
    describeLuck: (tUsual: string, tChange: string) =>
      `En el 95\u00a0% de las mezclas, el cambio no pasó de ${tUsual}. El tuyo es ${tChange}.`,
    luckVerdicts: {
      usual: 'La suerte sola puede producirlo, así que la app dice que es lo habitual.',
      better: 'La suerte sola casi nunca llega ahí, así que la app dice que mejoraste.',
      worse: 'La suerte sola casi nunca llega ahí, así que la app dice que empeoraste.',
    },
    luckLimit:
      'No es infalible. Si nada cambió, una métrica pasa ese límite por suerte 1 de cada 20 veces, y alguna de las seis, cerca de 1 de cada 4. Si miras después de cada partida, tarde o temprano verás un aviso falso. Y si varias partidas seguidas se parecen, por ejemplo por jugar cansado, los avisos falsos aumentan.',

    progressTitle: '6. Tu progreso',
    describeProgress: (nCount: number) =>
      `Cada punto de la línea es el promedio de esa partida y las ${nCount - 1} anteriores. Con cada partida nueva sale la más antigua. Así se ve hacia dónde vas, sin los saltos de una partida a otra.`,

    precisionTitle: '7. Cuánto puedes confiar en cada métrica',
    precisionHelp:
      'La barra es el margen de la suerte: la app solo anuncia cambios mayores. Una barra corta es una métrica estable. Si tu nivel cambia justo eso, la app lo notará cerca de la mitad de las veces, así que «lo habitual» no prueba que nada cambió. En las métricas de barra larga, el cambio anunciado suele parecer mayor de lo que es.',

    adviceTitle: '8. Cómo tener datos más fiables',
    adviceNow: 'Con tus partidas de ahora',
    adviceAlways: 'Siempre',
    adviceNothing:
      'Tus partidas están en buenas condiciones para comparar. No hay nada que corregir.',
    advice: {
      compareMore: (nRecent: number) =>
        `Comparas ${nRecent} partidas recientes. Con 10 se distinguen cambios más pequeños. Lo cambias en Ajustes, en «Partidas recientes».`,
      widenBaseline: (nBaseline: number) =>
        `Tu nivel habitual usa ${nBaseline} partidas, aunque tienes más guardadas. Con 20 o más es más estable. Lo cambias en Ajustes.`,
      playMore: (nBaseline: number) =>
        `Tu nivel habitual sale de solo ${nBaseline} partidas. Será más estable cuando llegues a 20 con estos filtros.`,
      chooseQueue: 'Estás mezclando colas. Elige una sola: en cada una se juega distinto.',
      choosePosition:
        'Estás mezclando posiciones. Elige una sola: un soporte y un central no tienen el mismo CS.',
      newChampions: (nMatches: number, nRecent: number) =>
        `En ${nMatches} de tus ${nRecent} partidas recientes usaste campeones que no están en tu nivel habitual. El cambio puede venir del campeón y no de cómo juegas.`,
      oldBaseline: (nDays: number) =>
        `Tu nivel habitual incluye partidas de hace ${nDays} días. Desde entonces el juego pudo cambiar con los parches.`,
    },
    generalAdvice: {
      updateOften:
        'Actualiza a menudo. Cada vez se descargan como máximo las últimas 50 partidas: si juegas más entre una actualización y otra, las del medio se pierden.',
      waitForMore:
        'No juzgues por una sola partida ni por un solo aviso. Si el cambio sigue ahí cuando todas las partidas recientes son nuevas, es mucho más creíble.',
      changeOneThing:
        'Si quieres saber si algo te funciona, cambia una sola cosa a la vez y mantén la misma cola, posición y campeones.',
    },
  },

  charts: {
    metric: 'Métrica',
    before: 'Antes',
    now: 'Ahora',
    better: 'Mejor',
    worse: 'Peor',
    usual: 'Lo habitual',
    change: 'Cambio',
    noBaseline: 'Sin base',
    formatPercent: (tSignedNumber: string) => `${tSignedNumber}\u00a0%`,
    changeHelp:
      'La zona sombreada es lo que tu promedio puede cambiar por pura suerte. Elige una métrica para ver su progreso.',
    describeRollingAverage: (nCount: number) => `Promedio de ${nCount} partidas`,
    middleHalf: 'Mitad central de tu nivel habitual',
    recent: 'Recientes',
    describeUsualAverage: (tValue: string) => `Promedio habitual ${tValue}`,
    describeForScreenReader: (tMetric: string) =>
      `${tMetric} en cada partida. Usa las flechas para recorrerlas.`,
    showAsTable: 'Ver como tabla',
    date: 'Fecha',
    result: 'Resultado',
    champion: 'Campeón',
  },

  metrics: {
    creepScorePerMinute: {
      name: 'CS por minuto',
      describeRise: (nPercent: number) => `Tu CS por minuto subió un ${nPercent}\u00a0%`,
      describeFall: (nPercent: number) => `Tu CS por minuto bajó un ${nPercent}\u00a0%`,
      advice: 'Revisa las oleadas que pierdes al rotar o al volver a base.',
    },
    goldPerMinute: {
      name: 'Oro por minuto',
      describeRise: (nPercent: number) => `Tu oro por minuto subió un ${nPercent}\u00a0%`,
      describeFall: (nPercent: number) => `Tu oro por minuto bajó un ${nPercent}\u00a0%`,
      advice: 'Suele seguir al CS y a las torres: mira primero esas dos cosas.',
    },
    damagePerMinute: {
      name: 'Daño por minuto',
      describeRise: (nPercent: number) => `Tu daño por minuto subió un ${nPercent}\u00a0%`,
      describeFall: (nPercent: number) => `Tu daño por minuto bajó un ${nPercent}\u00a0%`,
      advice: 'Comprueba si llegas tarde a las peleas o si compras menos daño.',
    },
    visionPerMinute: {
      name: 'Visión por minuto',
      describeRise: (nPercent: number) => `Tu visión por minuto subió un ${nPercent}\u00a0%`,
      describeFall: (nPercent: number) => `Tu visión por minuto bajó un ${nPercent}\u00a0%`,
      advice: 'Compra un centinela de control en cada vuelta a base.',
    },
    killDeathAssistRatio: {
      name: 'KDA',
      describeRise: (nPercent: number) => `Tu KDA subió un ${nPercent}\u00a0%`,
      describeFall: (nPercent: number) => `Tu KDA bajó un ${nPercent}\u00a0%`,
      advice: 'Mira si bajaron tus asistencias o si subieron tus muertes.',
    },
    deathsPerTenMinutes: {
      name: 'Muertes cada 10 min',
      describeRise: (nPercent: number) =>
        `Tus muertes cada 10 minutos subieron un ${nPercent}\u00a0%`,
      describeFall: (nPercent: number) =>
        `Tus muertes cada 10 minutos bajaron un ${nPercent}\u00a0%`,
      advice: 'Repasa las muertes sin visión cerca: son las más evitables.',
    },
  },

  errors: {
    fontFailed: 'No se pudo cargar esa fuente. Recarga la página y vuelve a intentarlo.',
    excelFileFailed:
      'No se pudo crear el archivo de Excel. Recarga la página y vuelve a intentarlo.',
    unreadableImage: 'No se pudo leer la imagen. Prueba con un PNG, JPG o WebP.',
    imageTooLarge: 'La imagen es demasiado pesada, incluso reducida. Prueba con otra.',
    endpointNotDefined:
      'El backend todavía no tiene este endpoint. Cuando exista, escribe su ruta en api-endpoints.config.ts.',
    unexpectedResponse: (tDetail: string) => `El backend respondió algo inesperado. ${tDetail}`,
    playerDataMissing: 'Faltan Name, TagLine o Puuid en la respuesta.',
    playerMatchesExpected: 'Se esperaban las partidas del jugador.',
    matchDataInvalid: (tKeys: string) => `Datos de partida ausentes o inválidos: ${tKeys}.`,
    unexpectedAppError: 'Ocurrió un error inesperado en la aplicación.',
    backendUnreachable: 'El backend no responde. Revisa que esté corriendo en el puerto 8080.',
    notJson: 'El backend respondió algo que no es JSON.',
    missingParameters: 'La petición fue rechazada: le faltan datos o no son válidos.',
    apiKeyRejected:
      'Riot rechazó la API key. Las de desarrollo vencen cada 24 horas: pega una nueva en Ajustes.',
    notFound: 'No se encontró en Riot. Revisa el nombre y el tag.',
    rateLimited:
      'Se alcanzó el límite de peticiones de Riot. Espera dos minutos y vuelve a intentarlo.',
    riotUnreachable:
      'El backend funciona, pero no pudo comunicarse con Riot. Revisa tu conexión a internet.',
    otherStatus: (nStatus: number) => `El backend respondió con el error ${nStatus}.`,
    storageDamaged: 'Había datos guardados dañados y no se pudieron leer.',
    storageFull: 'No se pudo guardar en el navegador: el almacenamiento está lleno o bloqueado.',
  },
};
