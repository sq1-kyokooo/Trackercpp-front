import { isDevMode } from '@angular/core';

/*
  THE ONLY FILE TO TOUCH WHEN A BACKEND URL CHANGES.

  An empty path ('') means "the backend does not have this endpoint yet": the app
  says so on screen instead of sending a request that cannot work.
*/

// With npm start, proxy.conf.json forwards /api to http://127.0.0.1:8080 (this avoids CORS).
// After npm run build there is no proxy: the backend itself serves the app, in the same address.
export const API_BASE_URL = isDevMode() ? '/api' : '';

export const API_ENDPOINT_PATHS = {
  // GET  ->  the same as downloadPlayerMatches, but only what is on disk, without asking Riot.
  // The first request when the app opens. {} or a 404 means that there are no local matches.
  readLocalMatches: '/localMatches',

  // GET  ->  UserData.json: { players: { "<puuid>": { gameName, tagLine }, ... }, lastPuuid }
  // Also when the app opens. {} or a 404 means that no player has been searched yet.
  readLocalPlayers: '/localPuuid',

  // GET ?gameName=..&tagLine=..  ->  { Name, TagLine, Puuid }
  findPlayerPuuid: '/getPuuid',

  // GET ?puuid=..  ->  { "<puuid>": { "LA2_123": { ...keys of BackendMatchResponse }, ... }, ... }
  // 400: Riot does not know that puuid, because it encrypts them differently for each API key.
  downloadPlayerMatches: '/getMatch',

  // POST api_key=.. in the body, as a form  ->  { success }
  // Changes the Riot API key without restarting the backend. Empty: Settings does not offer it.
  updateRiotApiKey: '/updateKey',
};

export const API_QUERY_PARAMETERS = {
  gameName: 'gameName',
  tagLine: 'tagLine',
  puuid: 'puuid',
  riotApiKey: 'api_key',

  // The Riot cluster to ask (americas, asia or europe), in the requests that reach Riot. Empty while
  // the backend does not read it: it is not sent, nor offered in Settings. To use it: 'region'.
  region: '',
};

export type ApiEndpointName = keyof typeof API_ENDPOINT_PATHS;

export function isRegionUsed(): boolean {
  return API_QUERY_PARAMETERS.region !== '';
}
