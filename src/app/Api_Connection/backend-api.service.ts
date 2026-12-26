import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { PlayedMatch } from '../Match_Managment/played-match.model';
import { SavedPlayer } from '../User_Managment/saved-player.model';
import {
  API_BASE_URL,
  API_ENDPOINT_PATHS,
  API_QUERY_PARAMETERS,
  ApiEndpointName,
  isRegionUsed,
} from './api-endpoints.config';
import { BackendPlayerResponse } from './backend-responses.model';
import {
  LocalPlayers,
  convertLocalPlayers,
  convertBackendMatchesOfPlayer,
  convertBackendPlayerToSavedPlayer,
} from './convert-backend-response';
import { EndpointNotDefinedError } from './describe-api-error';
import type { RegionCluster } from './region-clusters.config';

@Injectable({ providedIn: 'root' })
export class BackendApiService {
  private readonly svHttp = inject(HttpClient);

  async requestPlayerByRiotId(
    tGameName: string,
    tTagLine: string,
    tRegion: RegionCluster,
  ): Promise<SavedPlayer> {
    const pResponse = this.sendGetRequest<BackendPlayerResponse>('findPlayerPuuid', {
      [API_QUERY_PARAMETERS.gameName]: tGameName,
      [API_QUERY_PARAMETERS.tagLine]: tTagLine,
      ...buildRegionParameter(tRegion),
    });
    const oPlayer = convertBackendPlayerToSavedPlayer(await pResponse);
    return isRegionUsed() ? { ...oPlayer, region: tRegion } : oPlayer;
  }

  // The backend downloads the new matches and answers with all the saved ones.
  async requestPlayerMatches(tPuuid: string, tRegion: RegionCluster): Promise<PlayedMatch[]> {
    const pResponse = this.sendGetRequest<unknown>('downloadPlayerMatches', {
      [API_QUERY_PARAMETERS.puuid]: tPuuid,
      ...buildRegionParameter(tRegion),
    });
    return convertBackendMatchesOfPlayer(await pResponse, tPuuid);
  }

  // The whole Matches.json, still to be converted for each player.
  requestLocalMatches(): Promise<unknown> {
    return this.sendGetRequest<unknown>('readLocalMatches', {});
  }

  async requestLocalPlayers(): Promise<LocalPlayers> {
    return convertLocalPlayers(await this.sendGetRequest<unknown>('readLocalPlayers', {}));
  }

  // In the body and not in the URL, because URLs end up in logs and in the browser history.
  async sendApiKey(tApiKey: string): Promise<void> {
    const oForm = new HttpParams({ fromObject: { [API_QUERY_PARAMETERS.riotApiKey]: tApiKey } });
    await firstValueFrom(this.svHttp.post(buildEndpointUrl('updateRiotApiKey'), oForm));
  }

  private async sendGetRequest<ResponseBody>(
    tEndpointName: ApiEndpointName,
    mQueryParameters: Record<string, string>,
  ): Promise<ResponseBody> {
    const tUrl = buildEndpointUrl(tEndpointName);
    return firstValueFrom(this.svHttp.get<ResponseBody>(tUrl, { params: mQueryParameters }));
  }
}

function buildEndpointUrl(tEndpointName: ApiEndpointName): string {
  const tEndpointPath = API_ENDPOINT_PATHS[tEndpointName];
  if (tEndpointPath === '') throw new EndpointNotDefinedError(tEndpointName);
  return `${API_BASE_URL}${tEndpointPath}`;
}

function buildRegionParameter(tRegion: RegionCluster): Record<string, string> {
  return isRegionUsed() ? { [API_QUERY_PARAMETERS.region]: tRegion } : {};
}
