import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SPANISH_TEXTS } from '../Language_Translation/texts/spanish-texts';
import { SavedPlayersService } from '../User_Managment/saved-players.service';
import { readTypedApiKey } from './riot-api-key.config';
import { RiotApiKeyService } from './riot-api-key.service';

const API_KEY = 'RGAPI-00000000-0000-0000-0000-000000000000';

describe('RiotApiKeyService', () => {
  let svApiKey: RiotApiKeyService;
  let svHttp: HttpTestingController;
  const readMessage = () => svApiKey.sgKeyStatus()!.message(SPANISH_TEXTS);
  const savePlayer = () =>
    TestBed.inject(SavedPlayersService).savePlayerAndMakeActive({
      puuid: 'p1',
      gameName: 'Test',
      tagLine: 'LAS',
      isSample: false,
    });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    svApiKey = TestBed.inject(RiotApiKeyService);
    svHttp = TestBed.inject(HttpTestingController);
  });
  afterEach(() => svHttp.verify());

  it('accepts a key pasted with spaces or quotes, and nothing else', () => {
    expect(readTypedApiKey(` "${API_KEY}"\n`)).toBe(API_KEY);
    for (const tWrong of ['', 'RGAPI-', 'hola', `${API_KEY} ${API_KEY}`, `${API_KEY}\r\nX: 1`]) {
      expect(readTypedApiKey(tWrong)).toBeNull();
    }
  });

  it('does not send what is not a key', async () => {
    expect(await svApiKey.saveApiKey('hola')).toBe(false);
    expect(readMessage()).toBe(SPANISH_TEXTS.apiKey.notAKey);
  });

  it('sends the key as a form in the body, and the browser does not store it', async () => {
    const pSaved = svApiKey.saveApiKey(API_KEY);
    const { request: oRequest, flush } = readKeyRequest();
    expect(oRequest.method).toBe('POST');
    expect(oRequest.serializeBody()).toBe(`api_key=${API_KEY}`);
    expect(oRequest.detectContentTypeHeader()).toContain('application/x-www-form-urlencoded');
    flush({ success: 200 });
    expect(await pSaved).toBe(true);
    expect(readMessage()).toBe(SPANISH_TEXTS.apiKey.savedNotTried);
    expect(JSON.stringify(localStorage)).not.toContain('RGAPI');
  });

  it.each([
    [200, { p1: {} }, 'La clave funciona. No hay partidas nuevas.', false],
    [401, { error: 'x' }, 'Clave guardada. Riot rechazó la API key.', true],
  ])('tries the saved key with the active player: %i', async (nStatus, oBody, tText, isError) => {
    savePlayer();
    const pSaved = svApiKey.saveApiKey(API_KEY);
    readKeyRequest().flush({ success: 200 });
    await pSaved;
    svHttp.expectOne('/api/getMatch?puuid=p1').flush(oBody, { status: nStatus, statusText: 'x' });
    await vi.waitFor(() => expect(svApiKey.sgKeyStatus()!.isRunning).toBe(false));
    expect(readMessage()).toContain(tText);
    expect(svApiKey.sgKeyStatus()!.isError).toBe(isError);
  });

  it('says that the backend is old when it does not know the endpoint', async () => {
    const pSaved = svApiKey.saveApiKey(API_KEY);
    readKeyRequest().flush('', { status: 404, statusText: 'Not Found' });
    expect(await pSaved).toBe(false);
    expect(readMessage()).toBe(SPANISH_TEXTS.apiKey.backendOutdated);
  });

  function readKeyRequest() {
    const oTest = svHttp.expectOne('/api/updateKey');
    return { request: oTest.request, flush: oTest.flush.bind(oTest) };
  }
});
