import type { AppTexts } from './app-texts.model';

export const JAPANESE_TEXTS: AppTexts = {
  localeCode: 'ja-JP',
  detailSeparator: '、',

  pageTitles: {
    trends: '傾向',
    matches: '試合',
    matchDetail: '試合の詳細',
    players: 'プレイヤー',
    settings: '設定',
    howItWorks: 'しくみ',
  },

  shell: {
    sections: 'セクション',
    activePlayer: '表示中のプレイヤー',
    language: '言語',
    sampleNoticeStart: '表示中の試合は架空のデータです。',
    sampleNoticeLink: 'Riot IDを検索',
    sampleNoticeEnd: 'すると、自分の試合を表示できます。',
    legalNote:
      'Lol TrakerはRiot Gamesの承認を受けたものではなく、同社の見解を反映するものでもありません。League of Legendsおよびその画像はRiot Games, Inc.に帰属します。',
  },

  common: {
    cancel: 'キャンセル',
    trySampleData: 'サンプルデータで試す',
    samplePlayerName: 'サンプルプレイヤー',
    win: '勝利',
    loss: '敗北',
    remake: '再試合',
    unknownChampion: 'チャンピオン不明',
    describeResultWithChampion: (tResult, tChampion) => `${tChampion}で${tResult}`,
  },

  playerSearch: {
    riotId: 'Riot ID',
    placeholder: '名前#JP1',
    search: '検索して保存',
    searching: '検索中...',
    invalidRiotId: '名前とタグを#で区切って入力してください。例：名前#JP1',
  },

  savedPlayers: {
    savedHere: 'このブラウザに保存済み',
    active: '表示中',
    use: '表示する',
    remove: '削除',
    confirmRemove: 'プレイヤーと試合を削除',
    nobodySaved: '保存されたプレイヤーはまだいません。',
    countSavedMatches: (nCount) => `保存済みの試合：${nCount}`,
  },

  settings: {
    theme: 'テーマ',
    themeSystem: 'システムに合わせる',
    themeLight: 'ライト',
    themeDark: 'ダーク',
    region: '地域',
    regionNames: { americas: 'アメリカ', asia: 'アジア', europe: 'ヨーロッパ' },
    regionHelp:
      '地域はプレイヤーの検索に使われ、プレイヤーと一緒に保存されます。アメリカ：LAN、LAS、NA、BR。アジア：KR、JP。ヨーロッパ：EUW、EUNE、TR、RU。',
    recentMatchCount: '直近の試合数',
    baselineMatchCount: '普段のレベルとする試合数',
    comparisonHelp: '直近の試合を、その直前の試合（普段のレベル）と比較します。',
    updateInterval: '更新間隔',
    updateIntervalHelp: (nShortest, nLongest) =>
      `単位は秒です。アプリを開いている間、新しい試合を自動で取得します。最短${nShortest}秒、最長${nLongest}秒（1時間）です。空欄または0の場合は、手動で更新してください。`,
    browserData: 'このブラウザのデータ',
    browserDataHelp:
      '設定はこのブラウザにのみ保存されます。プレイヤーと試合はバックエンドもディスクに保存しており、ここからは削除されません。',
    loadSampleData: 'サンプルデータを読み込む',
    deleteEverything: 'すべて削除',
    confirmDeleteEverything: 'プレイヤー、試合、設定を削除',
  },

  apiKey: {
    title: 'APIキーを入力',
    help: 'キーはRiotのアカウントで無料で取得できます。開発用キーは24時間で失効するため、新しいキーをコピーしてここに貼り付けてください。キーはブラウザではなく、このパソコンに保存されます。',
    save: 'キーを保存',
    openPortal: 'Riotでキーを取得',
    renew: 'APIキーを変更',
    notAKey: 'RiotのAPIキーではないようです。キーは「RGAPI-」で始まります。',
    saving: 'キーを保存中...',
    trying: 'キーを保存しました。試合データで確認中です。30秒ほどかかることがあります。',
    saved: 'キーを保存しました。',
    savedNotTried: 'キーを保存しました。プレイヤーを検索すると確認されます。',
    works: 'キーは有効です。',
    backendOutdated:
      '起動中のバックエンドはキーの変更に対応していません。ビルドし直して再起動し、もう一度お試しください。',
    joinSentences: (tFirst, tSecond) => `${tFirst}${tSecond}`,
  },

  font: {
    title: 'フォント',
    help: '選ぶと、3つの言語すべてでアプリ全体の文字が変わります。',
    names: {
      classic: 'クラシック',
      fantasy: 'ファンタジー',
      tech: 'テクニカル',
      rounded: '丸文字',
      pixel: 'ドット',
      manga: 'マンガ',
    },
  },

  background: {
    title: '背景',
    help: '好きな色、自分の画像、チャンピオンやスキンの画像を選べます。',
    solidColor: '単色',
    customColor: 'ほかの色',
    ownImage: '自分の画像',
    uploadImage: '画像をアップロード',
    changeImage: '画像を変更',
    championImage: 'チャンピオンの画像',
    remove: '背景を解除',
    search: 'チャンピオンやスキンを検索',
    searchPlaceholder: 'アーリ、スターガーディアン...',
    allChampions: 'すべてのチャンピオン',
    catalogFailed: '背景の一覧を読み込めませんでした。ページを再読み込みしてください。',
    describeCount: (nCount) => `背景：${nCount}件`,
  },
  panelFrame: {
    title: 'パネルの枠',
    help: '枠だけが描かれた透過PNGをアップロードしてください。角の形はそのままで、辺がパネルの大きさに合わせて伸びます。',
    upload: '枠をアップロード',
    change: '枠を変更',
    remove: '枠を解除',
    size: '枠の大きさ',
    notPng: '枠はPNGファイルにしてください。',
    isEmpty: 'PNGに何も描かれていません。',
    isCenterFilled: 'PNGの中央は透明にしてください。枠だけを描いた画像が使えます。',
  },

  filters: { queue: 'キュー', position: 'ポジション', all: 'すべて' },

  queues: {
    400: 'ノーマル（ドラフト）',
    420: 'ランク ソロ/デュオ',
    430: 'ノーマル（ブラインド）',
    440: 'ランク フレックス',
    450: 'ランダムミッド（ARAM）',
    480: 'スイフトプレイ',
    490: 'クイックプレイ',
    700: 'Clash',
    1700: 'アリーナ',
  },
  nameUnknownQueue: (nQueueId) => `キュー ${nQueueId}`,

  positions: {
    TOP: 'トップ',
    JUNGLE: 'ジャングル',
    MIDDLE: 'ミッド',
    BOTTOM: 'ボット',
    UTILITY: 'サポート',
  },
  unknownPosition: 'ポジションなし',

  update: {
    updateMatches: '試合を更新',
    searchingNew: '新しい試合を検索中... 初回は30秒ほどかかることがあります。',
    describeSavedCount: (nCount) =>
      nCount === 0 ? '新しい試合はありません。' : `新しい試合を${nCount}件保存しました。`,
  },

  history: {
    noMatches: 'このプレイヤーの保存済みの試合はありません。「試合を更新」で取得してください。',
    creepScorePerMinute: 'CS/分',
    describeRecord: (nWins, nLosses, nWinPercent) =>
      `${nWins}勝${nLosses}敗（勝率${nWinPercent}%）`,
    showMore: (nHiddenCount) => `もっと見る（${nHiddenCount}）`,
  },

  matchExport: {
    exportAll: (nCount) => `すべてExcelに出力（${nCount}）`,
    describeRows: (nCount) =>
      `1行がこのプレイヤーの1試合で、新しい順に並んでいます。全${nCount}試合。複数の試合を平均するときは、合計を足してから一度だけ割ってください。指標どうしは平均しないでください。`,
    matchesSheet: '試合',
    guideSheet: '説明',
    guideTopic: '項目',
    guideMeaning: '意味',
    player: 'プレイヤー',
    matchId: '試合ID',
    duration: '試合時間（分）',
    kills: 'キル',
    deaths: 'デス',
    assists: 'アシスト',
    meanings: {
      matchId: 'Riotが付けた試合の識別番号。',
      date: '試合の開始日時（プレイヤーの現地時間）。',
      result:
        'プレイヤーの勝敗。「再試合」は5分未満で終わった試合で、平均には含めず、指標は空欄です。',
      champion: 'プレイヤーが使ったチャンピオン。',
      position: 'チーム内でのプレイヤーのポジション。',
      queue: '試合の種類。同じキューとポジションの試合だけを比較するのがおすすめです。',
      duration: '試合時間（分、小数）。30.5は30分30秒です。',
      kills: 'プレイヤーのキル数。',
      deaths: 'プレイヤーのデス数。',
      assists: 'プレイヤーのアシスト数。',
      creepScore: '倒したミニオンと中立モンスターの数。',
      gold: '獲得したゴールドの合計。',
      damage: 'チャンピオンに与えたダメージの合計。',
      visionScore: 'Riotが計算した視界スコア。',
      wardsPlaced: 'プレイヤーが設置したワードの数。',
      wardsKilled: 'プレイヤーが破壊した敵のワードの数。',
      itemsBought: '購入したアイテムの数（素材と消費アイテムを含む）。',
      creepScorePerMinute: 'CSを試合時間で割った値。高いほど良い。',
      goldPerMinute: 'ゴールドを試合時間で割った値。高いほど良い。',
      damagePerMinute: 'チャンピオンへのダメージを試合時間で割った値。高いほど良い。',
      visionPerMinute: '視界スコアを試合時間で割った値。高いほど良い。',
      killDeathAssistRatio: '（キル＋アシスト）÷デス。デスが0のときは1で割ります。高いほど良い。',
      deathsPerTenMinutes: '試合10分あたりのデス数。低いほど良い。',
    },
  },

  detail: {
    back: '試合一覧に戻る',
    comparison: '自分の平均との比較',
    metric: '指標',
    thisMatch: 'この試合',
    yourAverage: '自分の平均',
    describeComparedCount: (nCount) =>
      nCount === 0
        ? '同じキューとポジションの保存済みの試合は他にありません。'
        : `同じキューとポジションで保存済みの他の${nCount}試合の平均です。`,
    totals: '合計',
    killsDeathsAssists: 'キル / デス / アシスト',
    creepScore: 'CS',
    gold: 'ゴールド',
    damage: 'ダメージ',
    visionScore: '視界スコア',
    wardsPlaced: '設置したワード',
    wardsKilled: '破壊したワード',
    itemsBought: '購入したアイテム',
    notFound: 'この試合は、表示中のプレイヤーのデータに保存されていません。',
  },

  trends: {
    welcomeTitle: '今の調子は、普段より良い？悪い？',
    welcomeHelp: 'Riot IDを検索して、直近の試合をそれ以前の試合と比較しましょう。',
    noMatchesTitle: '保存された試合はまだありません',
    noMatchesHelp: '傾向を計算するには、試合をダウンロードしてください。',
    tooFewTitle: '比較に必要な試合が足りません',
    describeMissing: (nMissing) =>
      `この条件ではあと${nMissing}試合必要です。別のキューやポジションを選ぶか、もう少しプレイしてください。`,
    recentMatchesLabel: '直近の試合（新しい順）',
    compareWindows: (nRecent, nBaseline) => `直近${nRecent}試合と、その前の${nBaseline}試合`,
    describeProgressTitle: (tMetric) => `これまでの推移：${tMetric}`,
    describeProgressMissing: (nNeeded) =>
      `この条件で${nNeeded}試合に達すると、最初の頃からの変化がここに表示されます。`,
  },

  interpretation: {
    describeMainChange: (tChange, nMatches) => `直近${nMatches}試合で${tChange}`,
    everythingUsual: (nMatches) => `直近${nMatches}試合は普段どおりのレベルです`,
    describeOthers: (tNames, bNameCount, isBetter, isSameDirection) =>
      `${isSameDirection ? 'ほかにも' : '一方で、'}${tNames}が${isBetter ? '改善' : '悪化'}しました。`,
    restIsUsual: 'その他の指標は、普段の変動の範囲内です。',
    describeWins: (nWins, nMatches, nUsualPercent) =>
      `${nMatches}試合中${nWins}勝。それ以前の勝率は${nUsualPercent}%でした。`,
  },

  progress: {
    describeChange: (nCount, tFirst, tLast, tChange, tVerdict) =>
      `保存済みの最初の${nCount}試合の平均は${tFirst}、最新の${nCount}試合の平均は${tLast}です（${tChange}）。${tVerdict}`,
    better: 'はっきりと改善しています。',
    worse: 'はっきりと悪化しています。',
    usual: '偶然かもしれない変化です。',
  },

  howItWorks: {
    intro: (tFilters) =>
      `アプリの計算方法を、あなた自身の試合（${tFilters}）を使って順番に説明します。`,
    introSample:
      'この条件では、あなたの試合がまだ足りません。それまでは、架空の試合を例に使います。',
    exampleMetric: '例に使う指標',
    showNumbers: '数値を見る',

    selectionTitle: '1. どの試合を比べるか',
    selectionHelp:
      '同じキュー、同じポジションの、条件が近い試合だけを比べます。5分未満で終わる再試合は数えません。最新の試合が「直近」、その直前の試合が「普段のレベル」です。',
    savedMatches: '保存済みの試合',
    similarMatches: '同じキューとポジション',
    validMatches: '再試合を除く',
    recentMatches: '直近',
    baselineMatches: '普段のレベル',

    oneMatchTitle: '2. 1試合の値',
    oneMatchHelp:
      '合計だけでは判断できません。CS 200は20分なら多く、40分なら少ない数字です。そのため、合計を割って比べます。これは最新の試合での計算です。',
    units: {
      creepScorePerMinute: { amount: 'CS', divisor: '分' },
      goldPerMinute: { amount: 'ゴールド', divisor: '分' },
      damagePerMinute: { amount: 'ダメージ', divisor: '分' },
      visionPerMinute: { amount: '視界スコア', divisor: '分' },
      killDeathAssistRatio: { amount: 'キルとアシスト', divisor: 'デス' },
      deathsPerTenMinutes: { amount: 'デス', divisor: '区間（1区間10分）' },
    },

    averageTitle: '3. 複数の試合の平均',
    averageHelp:
      '全試合の合計を足し、最後に一度だけ割ります。長い試合は短い試合より重みが大きくなり、短くて極端な試合は結果にほとんど影響しません。',
    describeAverage: (nCount) => `直近${nCount}試合の合計：`,
    describeSimpleAverage: (tSimple, tReal) =>
      `1試合ごとの値を単純に平均すると、${tReal}ではなく${tSimple}になります。`,
    averageChart: '棒は直近の各試合、縦線は平均です。',

    rangeTitle: '4. 試合ごとのばらつき',
    describeRange: (nCount, tLow, tHigh) =>
      `毎回同じようにプレイできる人はいません。点は「普段のレベル」の${nCount}試合です。中央の半分は${tLow}から${tHigh}の間にあり、色の付いた帯で示しています。線は平均です。`,

    luckTitle: '5. 本当の変化か、偶然か',
    describeShuffles: (nRecent, nTotal, tShuffles) =>
      `その${nTotal}試合をまとめて混ぜ、無作為に選んだ${nRecent}試合を「直近」とみなします。これを${tShuffles}回繰り返し、平均がどれだけ変わるかを記録します。順番は無作為なので、この変化はすべて偶然によるものです。`,
    luckChart: '混ぜたときに平均がどれだけ変わったか。棒が高いほど、よく起きた変化です。',
    luckZone: '混ぜた結果の95%',
    yourChange: 'あなたの変化',
    shuffleCount: '回数',
    describeLuck: (tUsual, tChange) =>
      `混ぜた結果の95%で、変化は${tUsual}以内でした。あなたの変化は${tChange}です。`,
    luckVerdicts: {
      usual: '偶然だけでも起こり得るので、アプリは「普段どおり」と判断します。',
      better: '偶然だけではめったに届かないので、アプリは「改善」と判断します。',
      worse: '偶然だけではめったに届かないので、アプリは「悪化」と判断します。',
    },
    luckLimit:
      '完全ではありません。何も変わっていなくても、1つの指標が偶然この範囲を超えることは20回に1回、6つのどれかが超えることはおよそ4回に1回あります。1試合ごとに確認していると、いつかは誤った知らせが出ます。また、疲れているときなど、似た内容の試合が続くと、誤りは増えます。',

    progressTitle: '6. これまでの推移',
    describeProgress: (nCount) =>
      `線の各点は、その試合と直前の${nCount - 1}試合の平均です。新しい試合が入るたびに、いちばん古い試合が外れます。1試合ごとの上下に惑わされず、向かっている方向が分かります。`,

    precisionTitle: '7. 各指標をどこまで信頼できるか',
    precisionHelp:
      '棒は偶然の幅を表し、アプリはそれより大きな変化だけを知らせます。棒が短い指標は安定しています。実力がちょうどこの幅だけ変わった場合、アプリが気づくのは約半分です。「普段どおり」は、何も変わっていない証拠ではありません。棒が長い指標では、知らせた変化が実際より大きく見えがちです。',

    adviceTitle: '8. データの信頼性を高めるには',
    adviceNow: '今の試合データについて',
    adviceAlways: 'いつでも',
    adviceNothing: '比較に適したデータです。直すところはありません。',
    advice: {
      compareMore: (nRecent) =>
        `現在は直近${nRecent}試合を比べています。10試合にすると、より小さな変化も見分けられます。設定の「直近の試合数」で変更できます。`,
      widenBaseline: (nBaseline) =>
        `もっと多くの試合が保存されていますが、普段のレベルには${nBaseline}試合しか使っていません。20試合以上にすると安定します。設定で変更できます。`,
      playMore: (nBaseline) =>
        `普段のレベルは、まだ${nBaseline}試合だけで計算しています。この条件で20試合に達すると、より安定します。`,
      chooseQueue:
        '複数のキューが混ざっています。キューごとに戦い方が違うので、1つだけ選びましょう。',
      choosePosition:
        '複数のポジションが混ざっています。サポートとミッドではCSが違うので、1つだけ選びましょう。',
      newChampions: (nMatches, nRecent) =>
        `直近${nRecent}試合のうち${nMatches}試合で、普段のレベルに含まれないチャンピオンを使っています。変化の原因は、プレイではなくチャンピオンかもしれません。`,
      oldBaseline: (nDays) =>
        `普段のレベルに${nDays}日前の試合が含まれています。その後のパッチでゲームが変わった可能性があります。`,
    },
    generalAdvice: {
      updateOften:
        'こまめに更新しましょう。一度にダウンロードできるのは最新の50試合までです。更新の間にそれ以上プレイすると、途中の試合は保存されません。',
      waitForMore:
        '1試合や1回の知らせだけで判断しないようにしましょう。直近の試合がすべて新しい試合に入れ替わっても変化が残っていれば、ずっと信頼できます。',
      changeOneThing:
        '何かの効果を確かめたいときは、一度に変えることを1つにして、キュー、ポジション、チャンピオンはそのままにしましょう。',
    },
  },

  charts: {
    metric: '指標',
    before: '以前',
    now: '現在',
    better: '改善',
    worse: '悪化',
    usual: '普段どおり',
    change: '変化',
    noBaseline: '基準なし',
    formatPercent: (tSignedNumber) => `${tSignedNumber}%`,
    changeHelp:
      '色の付いた部分は、偶然だけで平均が変わり得る範囲です。指標を選ぶと推移が見られます。',
    describeRollingAverage: (nCount) => `${nCount}試合の平均`,
    middleHalf: '普段のレベルの中央の半分',
    recent: '直近',
    describeUsualAverage: (tValue) => `普段の平均 ${tValue}`,
    describeForScreenReader: (tMetric) => `試合ごとの${tMetric}。矢印キーで移動できます。`,
    showAsTable: '表で見る',
    date: '日時',
    result: '結果',
    champion: 'チャンピオン',
  },

  metrics: {
    creepScorePerMinute: {
      name: '毎分CS',
      describeRise: (nPercent) => `毎分CSが${nPercent}%上昇`,
      describeFall: (nPercent) => `毎分CSが${nPercent}%低下`,
      advice: 'ロームやリコールの間に失っているウェーブを確認しましょう。',
    },
    goldPerMinute: {
      name: '毎分ゴールド',
      describeRise: (nPercent) => `毎分ゴールドが${nPercent}%上昇`,
      describeFall: (nPercent) => `毎分ゴールドが${nPercent}%低下`,
      advice: 'CSとタワーに左右されやすい指標です。まずその2つを見直しましょう。',
    },
    damagePerMinute: {
      name: '毎分ダメージ',
      describeRise: (nPercent) => `毎分ダメージが${nPercent}%上昇`,
      describeFall: (nPercent) => `毎分ダメージが${nPercent}%低下`,
      advice: '集団戦に遅れていないか、火力アイテムが減っていないか確認しましょう。',
    },
    visionPerMinute: {
      name: '毎分視界スコア',
      describeRise: (nPercent) => `毎分視界スコアが${nPercent}%上昇`,
      describeFall: (nPercent) => `毎分視界スコアが${nPercent}%低下`,
      advice: 'リコールのたびにコントロールワードを買いましょう。',
    },
    killDeathAssistRatio: {
      name: 'KDA',
      describeRise: (nPercent) => `KDAが${nPercent}%上昇`,
      describeFall: (nPercent) => `KDAが${nPercent}%低下`,
      advice: 'アシストが減ったのか、デスが増えたのかを確認しましょう。',
    },
    deathsPerTenMinutes: {
      name: '10分あたりのデス',
      describeRise: (nPercent) => `10分あたりのデスが${nPercent}%増加`,
      describeFall: (nPercent) => `10分あたりのデスが${nPercent}%減少`,
      advice: '近くに視界がない状態でのデスを見直しましょう。最も防ぎやすいデスです。',
    },
  },

  errors: {
    fontFailed: 'フォントを読み込めませんでした。ページを再読み込みして、もう一度お試しください。',
    excelFileFailed:
      'Excelファイルを作成できませんでした。ページを再読み込みして、もう一度お試しください。',
    unreadableImage: '画像を読み込めませんでした。PNG、JPG、WebPをお試しください。',
    imageTooLarge: '縮小しても画像の容量が大きすぎます。別の画像をお試しください。',
    endpointNotDefined:
      'このエンドポイントはまだバックエンドにありません。完成したら、api-endpoints.config.tsにパスを記入してください。',
    unexpectedResponse: (tDetail) => `バックエンドから予期しない応答がありました。${tDetail}`,
    playerDataMissing: '応答にName、TagLine、Puuidのいずれかがありません。',
    playerMatchesExpected: 'プレイヤーの試合データが必要です。',
    matchDataInvalid: (tKeys) => `試合データが不足しているか、無効です：${tKeys}`,
    unexpectedAppError: 'アプリで予期しないエラーが発生しました。',
    backendUnreachable: 'バックエンドが応答しません。ポート8080で起動しているか確認してください。',
    notJson: 'バックエンドの応答がJSONではありません。',
    missingParameters: 'リクエストが拒否されました。データが不足しているか、無効です。',
    apiKeyRejected:
      'RiotにAPIキーを拒否されました。開発用キーは24時間で失効するため、設定で新しいキーを貼り付けてください。',
    notFound: 'Riotで見つかりませんでした。名前とタグを確認してください。',
    rateLimited: 'Riotのリクエスト上限に達しました。2分待ってから、もう一度お試しください。',
    riotUnreachable:
      'バックエンドは動作していますが、Riotに接続できませんでした。インターネット接続を確認してください。',
    otherStatus: (nStatus) => `バックエンドがエラー${nStatus}を返しました。`,
    storageDamaged: '保存データの一部が破損しており、読み込めませんでした。',
    storageFull: 'ブラウザに保存できませんでした。ストレージが満杯か、ブロックされています。',
  },
};
