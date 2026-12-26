import { Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../Language_Translation/language.service';
import { SavedPlayersService } from '../../User_Managment/saved-players.service';
import { LocalDataService } from '../../Local_Data/local-data.service';
import { RenewKeyLinkComponent } from '../../Riot_Api_Key/renew-key-link.component';
import { UpdateMatchesService } from './update-matches.service';

@Component({
  selector: 'app-update-matches-button',
  imports: [RenewKeyLinkComponent],
  template: `
    @if (svPlayers.cpActivePlayer(); as oPlayer) {
      @if (!oPlayer.isSample) {
        <button
          type="button"
          class="button"
          [disabled]="cpIsButtonBusy()"
          (click)="svUpdate.downloadNewMatches(oPlayer)"
        >
          {{ svLanguage.cpTexts().update.updateMatches }}
        </button>
        <p
          role="status"
          [class.is-error]="cpVisibleStatus()?.isError"
          [textContent]="cpVisibleStatus()?.message?.(svLanguage.cpTexts()) ?? ''"
        ></p>
        <app-renew-key-link [message]="cpVisibleStatus()?.message" />
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 16px;
    }
    :host:empty {
      display: none;
    }
    p {
      order: 1; /* After any button that a page puts beside this one */
      flex: 1 1 240px;
      max-width: 60ch;
    }
    app-renew-key-link {
      order: 1;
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
export class UpdateMatchesButtonComponent {
  protected readonly svLanguage = inject(LanguageService);
  protected readonly svPlayers = inject(SavedPlayersService);
  private readonly svLocalData = inject(LocalDataService);
  protected readonly svUpdate = inject(UpdateMatchesService);

  // An automatic update does not disable the button: it would blink, and lose the keyboard focus.
  protected readonly cpIsButtonBusy = computed(() => {
    const oStatus = this.svUpdate.sgUpdateStatus();
    return oStatus !== null && oStatus.isRunning && !oStatus.isAutomatic;
  });

  // A message about one player must not appear while looking at another. Before the first update,
  // it says why the local matches could not be read, if they could not.
  protected readonly cpVisibleStatus = computed(() => {
    const oStatus = this.svUpdate.sgUpdateStatus();
    if (oStatus?.puuid === this.svPlayers.cpActivePlayer()?.puuid) return oStatus;
    const describeLoadError = this.svLocalData.sgMatchesError();
    return describeLoadError && { isError: true, message: describeLoadError };
  });
}
