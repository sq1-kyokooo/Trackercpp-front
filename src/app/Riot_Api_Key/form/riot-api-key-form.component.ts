import { Component, inject } from '@angular/core';
import { LanguageService } from '../../Language_Translation/language.service';
import { RIOT_PORTAL_URL } from '../riot-api-key.config';
import { RiotApiKeyService } from '../riot-api-key.service';

@Component({
  selector: 'app-riot-api-key-form',
  template: `
    @let oTexts = svLanguage.cpTexts();
    @let oStatus = svApiKey.sgKeyStatus();
    <h2 id="api-key-title">{{ oTexts.apiKey.title }}</h2>
    <p class="text-soft" id="api-key-help">{{ oTexts.apiKey.help }}</p>
    <form (submit)="saveApiKey($event, elApiKey)">
      <input
        #elApiKey
        name="riotApiKey"
        type="text"
        placeholder="RGAPI-..."
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        aria-labelledby="api-key-title"
        aria-describedby="api-key-help api-key-status"
      />
      <button type="submit" class="button" [disabled]="oStatus?.isRunning">
        {{ oTexts.apiKey.save }}
      </button>
      <a class="button button-quiet" [href]="tPortalUrl" target="_blank" rel="noopener">{{
        oTexts.apiKey.openPortal
      }}</a>
    </form>
    <p
      id="api-key-status"
      role="status"
      [class.is-error]="oStatus?.isError"
      [textContent]="oStatus?.message?.(oTexts) ?? ''"
    ></p>
  `,
  styles: `
    :host {
      display: grid;
      gap: 12px;
    }
    form {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    input {
      flex: 1 1 260px;
      min-width: 0;
      max-width: 460px;
    }
    p {
      max-width: 70ch;
    }
    p:empty {
      position: absolute; /* Takes no space, but screen readers still watch it */
    }
    p.is-error {
      padding-left: 10px;
      border-left: 3px solid var(--color-worse);
    }
  `,
})
export class RiotApiKeyFormComponent {
  protected readonly svLanguage = inject(LanguageService);
  protected readonly svApiKey = inject(RiotApiKeyService);
  protected readonly tPortalUrl = RIOT_PORTAL_URL;

  // Once saved, the key does not stay on the screen.
  protected async saveApiKey(evSubmit: Event, elApiKey: HTMLInputElement): Promise<void> {
    evSubmit.preventDefault();
    if (await this.svApiKey.saveApiKey(elApiKey.value)) elApiKey.value = '';
  }
}
