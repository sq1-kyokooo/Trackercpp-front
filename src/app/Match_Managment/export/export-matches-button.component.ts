import { Component, inject, signal } from '@angular/core';
import { LanguageService } from '../../Language_Translation/language.service';
import { SavedPlayer } from '../../User_Managment/saved-player.model';
import { SavedPlayersService } from '../../User_Managment/saved-players.service';
import { SavedMatchesService } from '../saved-matches.service';
import { ExportMatchesService } from './export-matches.service';

// Exports every saved match, whatever the filters say. That is why the button shows how many.
@Component({
  selector: 'app-export-matches-button',
  template: `
    @if (svPlayers.cpActivePlayer(); as oPlayer) {
      <button type="button" class="button button-quiet" (click)="exportMatches(oPlayer)">
        {{ svLanguage.cpTexts().matchExport.exportAll(svMatches.cpActivePlayerMatches().length) }}
      </button>
      @if (sgHasFailed()) {
        <p role="alert">{{ svLanguage.cpTexts().errors.excelFileFailed }}</p>
      }
    }
  `,
})
export class ExportMatchesButtonComponent {
  private readonly svExport = inject(ExportMatchesService);
  protected readonly svLanguage = inject(LanguageService);
  protected readonly svPlayers = inject(SavedPlayersService);
  protected readonly svMatches = inject(SavedMatchesService);
  protected readonly sgHasFailed = signal(false);

  protected async exportMatches(oPlayer: SavedPlayer): Promise<void> {
    this.sgHasFailed.set(false);
    try {
      await this.svExport.downloadExcelFile(oPlayer);
    } catch {
      this.sgHasFailed.set(true);
    }
  }
}
