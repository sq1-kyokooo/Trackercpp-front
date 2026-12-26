import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_QUERY_PARAMETERS } from './api-endpoints.config';
import { BackendApiService } from './backend-api.service';

describe('BackendApiService', () => {
  afterEach(() => (API_QUERY_PARAMETERS.region = ''));

  it('does not send or remember the region while the backend does not use it', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const pPlayer = TestBed.inject(BackendApiService).requestPlayerByRiotId('Test', 'KR1', 'asia');
    TestBed.inject(HttpTestingController)
      .expectOne('/api/getPuuid?gameName=Test&tagLine=KR1')
      .flush({ Name: 'Test', TagLine: 'KR1', Puuid: 'p1' });
    expect(await pPlayer).not.toHaveProperty('region');
  });

  it('searches in the chosen region and remembers it with the player, once it is used', async () => {
    API_QUERY_PARAMETERS.region = 'region';
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const pPlayer = TestBed.inject(BackendApiService).requestPlayerByRiotId('Test', 'KR1', 'asia');
    TestBed.inject(HttpTestingController)
      .expectOne('/api/getPuuid?gameName=Test&tagLine=KR1&region=asia')
      .flush({ Name: 'Test', TagLine: 'KR1', Puuid: 'p1' });
    expect(await pPlayer).toMatchObject({ puuid: 'p1', region: 'asia' });
  });

  it('asks for the matches with the saved puuid, without searching the player again', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const pMatches = TestBed.inject(BackendApiService).requestPlayerMatches('p1', 'americas');
    TestBed.inject(HttpTestingController).expectOne('/api/getMatch?puuid=p1').flush({ p1: {} });
    expect(await pMatches).toEqual([]);
  });
});
