import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AppBackgroundComponent } from '../App_Background/display/app-background.component';
import { AppFontService } from '../App_Font/app-font.service';
import { AppSettingsService } from '../App_Settings/app-settings.service';
import { BrowserStorageService } from '../Browser_Storage/browser-storage.service';
import { LanguageService } from '../Language_Translation/language.service';
import { LanguagePickerComponent } from '../Language_Translation/picker/language-picker.component';
import { TranslatedLabelsService } from '../Language_Translation/translated-labels.service';
import { AutomaticUpdateService } from '../Match_Managment/update/automatic-update.service';
import { PanelFrameService } from '../Panel_Frame/panel-frame.service';
import { SavedPlayersService } from '../User_Managment/saved-players.service';

@Component({
  selector: 'app-root',
  imports: [
    AppBackgroundComponent,
    LanguagePickerComponent,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css',
})
export class AppShellComponent {
  protected readonly svPlayers = inject(SavedPlayersService);
  protected readonly sgStorageError = inject(BrowserStorageService).sgLastStorageError;
  protected readonly svLanguage = inject(LanguageService);
  protected readonly svLabels = inject(TranslatedLabelsService);
  protected readonly aSections = [
    'trends',
    'matches',
    'players',
    'settings',
    'howItWorks',
  ] as const;
  protected readonly cpIsShowingSample = computed(
    () => this.svPlayers.cpActivePlayer()?.isSample ?? false,
  );

  // Created here so the saved theme, font and panel frame are applied as soon as the app opens.
  private readonly svSettings = inject(AppSettingsService);
  private readonly svFont = inject(AppFontService);
  private readonly svPanelFrame = inject(PanelFrameService);
  // And here, so it works on every page.
  private readonly svAutomaticUpdate = inject(AutomaticUpdateService);

  protected changeActivePlayer(evChange: Event): void {
    this.svPlayers.makePlayerActive((evChange.target as HTMLSelectElement).value);
  }
}
