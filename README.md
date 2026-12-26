# Lol Traker: frontend

Personal League of Legends dashboard. It compares your last games with your own usual level and
explains what changed. The C++ backend only delivers raw match data: every statistic,
interpretation and chart is calculated here. Built with Angular 22.

There is no login and no database. Players, matches and settings live in the browser's `localStorage`.

## Run

```bash
npm install
npm start        # http://127.0.0.1:4200, with the backend running on port 8080
npm test
npm run build
```

Without a backend, use "Probar con datos de ejemplo" on the first screen.

## Connect a backend endpoint

Edit only `src/app/Api_Connection/api-endpoints.config.ts`. An empty path means "not available yet".

| Variable                | Request                                  | Expected response                                                             |
| ----------------------- | ---------------------------------------- | ----------------------------------------------------------------------------- |
| `readLocalMatches`      | none                                     | The same as `downloadPlayerMatches`, from disk. `{}` or 404: none             |
| `readLocalPlayers`      | none                                     | `{ players: { puuid: { gameName, tagLine } }, lastPuuid }`. `{}` or 404: none |
| `findPlayerPuuid`       | `?gameName=&tagLine=`                    | `{ Name, TagLine, Puuid }`                                                    |
| `downloadPlayerMatches` | `?puuid=`                                | `{ puuid: { matchId: match } }`, match with keys of `ParseMatchToJson`        |
| `updateRiotApiKey`      | `POST`, `api_key=` in the body as a form | `{ success }`                                                                 |

All of them are `GET` except `updateRiotApiKey`, which changes the Riot API key from Settings. The backend
stores the key and the browser never does.

`downloadPlayerMatches` uses the saved puuid. Riot encrypts them for each API key, so on a 400 the app asks
`findPlayerPuuid` for the new one, moves the player's matches to it and tries once more.

`readLocalMatches` and `readLocalPlayers` are the first requests when the app opens.

The Riot cluster (`americas`, `asia` or `europe`) is not sent for now. When the backend reads it, write its
parameter name in `API_QUERY_PARAMETERS.region`: it will be sent, and offered in Settings.

Match times: `secondsTimeMatch` in seconds, both timestamps in milliseconds. Errors must carry a
JSON body. With `npm start`, `proxy.conf.json` forwards `/api` to the backend, so CORS is not needed.

After `npm run build` the requests have no `/api`: the backend has to serve the folder
`dist/lol-tracker-frontend/browser` itself, and answer with `index.html` to any path it does not know.

## Folders

| Folder in `src/app`    | Contents                                                                    |
| ---------------------- | --------------------------------------------------------------------------- |
| `App_Shell`            | Top bar, routes, startup                                                    |
| `Api_Connection`       | URLs, requests, response conversion, error messages                         |
| `Browser_Storage`      | Reading and writing `localStorage`                                          |
| `User_Managment`       | `search`, `saved_players`                                                   |
| `Match_Managment`      | `history`, `detail`, `filters`, `update`, `export`, `sample_data`           |
| `Champion_Gallery`     | Champion names, `portrait`, `splash_art`, `quote`, `moving_wall`            |
| `Language_Translation` | `texts` (one file per language), language picker, dates and numbers         |
| `Performance_Trends`   | `calculation` (statistics and interpretation), `charts`, `dashboard`        |
| `App_Background`       | Color, champion or uploaded image behind the app: `display`, `picker`       |
| `App_Font`             | Fonts that can be chosen: `styles` (one file per option), `picker`          |
| `Local_Data`           | Players and matches that the backend has on disk, read when the app opens   |
| `Riot_Api_Key`         | Section of Settings to enter the Riot API key, and the link to it on errors |
| `Panel_Frame`          | Uploaded PNG borders for the panels: measuring, `picker`                    |
| `Image_Upload`         | Opening uploaded images and reducing them to fit `localStorage`             |
| `How_It_Works`         | Page that explains the calculations with the player's own matches           |
| `App_Settings`         | Theme and how many matches to compare                                       |
| `Shared_Ui`            | Pieces used by several sections                                             |

## How the statistics are calculated

Everything is in `Performance_Trends/calculation`, and the page "¿Cómo funciona?" explains it to the
player. If a calculation changes, that page must change too.

- **Average**: all the amounts added up, divided once by all the minutes (or deaths, for KDA).
- **Verdict**: a permutation test (`shuffle-matches.ts`). The matches are shuffled 5000 times, and a
  change is only "better" or "worse" when 95 % of the shuffles stay below it.
- **Progress**: average of each match and the ones before it, over every saved match.

## Export to Excel

"Exportar todas a Excel", in Partidas, downloads every saved match of the active player as an `.xlsx`,
in the current language. The first sheet has one row per match; the second explains every column, so
an external AI can understand the file. A new column is added in `listColumns`, in
`Match_Managment/export/export-matches.service.ts`. `fflate` compresses the file.

## Languages and fonts

The app speaks Spanish, English and Japanese, and starts in the browser's language. Every visible
text is in `src/app/Language_Translation/texts`. The Spanish file is the reference: a text missing in
another language does not compile. By default, Spanish and English use Squada One, and Japanese uses Shippori Antique.

Other fonts can be chosen in Settings. Each option pairs one font for Spanish and English with a
Japanese one. To add another: a file in `App_Font/styles`, its entry in `angular.json` (`inject: false`,
so it is loaded only when used), its id in `font-options.config.ts` and its name in the three languages.
`--font-scale` makes it take up about the same space as the default font. Widths of headings over
champion art are in pixels, not `ch`, because `ch` changes with the font.

## Champion images

Portraits are stored in `public/champion_portraits`. When Riot releases a champion, run
`npm run download-champion-images`. `npm run update-champion-backgrounds` rebuilds the list of skins offered as
backgrounds, keeping only those with an image. Large art is loaded from Riot's Data Dragon when shown.

`npm run update-champion-quotes` rebuilds `public/champion_quotes.json`, the official lines shown in a
match's banner. They come from Riot's Universe, Legends of Runeterra and the game texts.

`public/logo.svg` is our own: the L of the name, with a base that rises like a trend. `favicon.svg` repeats it.

## Naming

Functions say what they do: `calculateMetricTrend`, `deletePlayerAndMatches`.
Variables start with what they hold:

| Prefix | Holds                  | Prefix | Holds                  |
| ------ | ---------------------- | ------ | ---------------------- |
| `p`    | Promise                | `sg`   | Signal (Angular state) |
| `b`    | Junk, never used       | `cp`   | Computed signal        |
| `t`    | Text                   | `sv`   | Service                |
| `n`    | Number                 | `ev`   | Event                  |
| `a`    | Array                  | `el`   | HTML element           |
| `o`    | Object                 | `e`    | Caught error           |
| `m`    | Map, set or dictionary | `is`   | Boolean                |

Constants use `UPPER_CASE`. Object properties have no prefix: they are data (`match.creepScore`).

## License

[MIT](LICENSE), for the code. It does not cover the champion portraits, backgrounds and quotes, which belong to
Riot Games.

Lol Traker isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or
anyone officially involved in producing or managing League of Legends. League of Legends and its
images are property of Riot Games, Inc.
