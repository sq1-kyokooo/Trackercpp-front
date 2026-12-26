import { Component, inject } from '@angular/core';
import { ChampionPortraitComponent } from '../../Champion_Gallery/portrait/champion-portrait.component';
import { findMostPlayedChampion } from '../../Match_Managment/summarize-matches';
import { SampleDataService } from '../../Match_Managment/sample_data/sample-data.service';
import { SavedMatchesService } from '../../Match_Managment/saved-matches.service';
import { LanguageService } from '../../Language_Translation/language.service';
import { TranslatedLabelsService } from '../../Language_Translation/translated-labels.service';
import { ConfirmButtonComponent } from '../../Shared_Ui/confirm-button.component';
import { SavedPlayersService } from '../saved-players.service';
import { PlayerSearchFormComponent } from '../search/player-search-form.component';

@Component({
  selector: 'app-players-page',
  imports: [ChampionPortraitComponent, PlayerSearchFormComponent, ConfirmButtonComponent],
  templateUrl: './players-page.component.html',
  styleUrl: './players-page.component.css',
})
export class PlayersPageComponent {
  protected readonly svPlayers = inject(SavedPlayersService);
  protected readonly svMatches = inject(SavedMatchesService);
  protected readonly svSampleData = inject(SampleDataService);
  protected readonly svLanguage = inject(LanguageService);
  protected readonly svLabels = inject(TranslatedLabelsService);

  protected findFavoriteChampion(tPuuid: string): string | null {
    return findMostPlayedChampion(this.svMatches.getMatchesOfPlayer(tPuuid));
  }

  protected countMatches(tPuuid: string): number {
    return this.svMatches.getMatchesOfPlayer(tPuuid).length;
  }
}
