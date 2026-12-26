import { Component, inject } from '@angular/core';
import { API_ENDPOINT_PATHS, isRegionUsed } from '../Api_Connection/api-endpoints.config';
import { REGION_CLUSTERS, RegionCluster } from '../Api_Connection/region-clusters.config';
import { FontPickerComponent } from '../App_Font/picker/font-picker.component';
import { BackgroundPickerComponent } from '../App_Background/picker/background-picker.component';
import { BrowserStorageService } from '../Browser_Storage/browser-storage.service';
import { LanguageService } from '../Language_Translation/language.service';
import { SampleDataService } from '../Match_Managment/sample_data/sample-data.service';
import {
  LONGEST_UPDATE_INTERVAL,
  SHORTEST_UPDATE_INTERVAL,
  readTypedInterval,
} from '../Match_Managment/update/update-interval.config';
import { PanelFramePickerComponent } from '../Panel_Frame/picker/panel-frame-picker.component';
import { RiotApiKeyFormComponent } from '../Riot_Api_Key/form/riot-api-key-form.component';
import { ConfirmButtonComponent } from '../Shared_Ui/confirm-button.component';
import { SavedPlayersService } from '../User_Managment/saved-players.service';
import { AppSettings, AppSettingsService, ColorTheme } from './app-settings.service';

type NumericSettingName = Exclude<
  keyof AppSettings,
  | 'colorTheme'
  | 'font'
  | 'regionCluster'
  | 'language'
  | 'backgroundColor'
  | 'backgroundImageName'
  | 'panelFrameSize'
  | 'updateIntervalSeconds'
>;

@Component({
  selector: 'app-settings-page',
  imports: [
    BackgroundPickerComponent,
    ConfirmButtonComponent,
    FontPickerComponent,
    PanelFramePickerComponent,
    RiotApiKeyFormComponent,
  ],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.css',
})
export class SettingsPageComponent {
  private readonly svSettings = inject(AppSettingsService);
  private readonly svPlayers = inject(SavedPlayersService);
  private readonly svStorage = inject(BrowserStorageService);
  protected readonly svLanguage = inject(LanguageService);
  protected readonly svSampleData = inject(SampleDataService);
  protected readonly sgSettings = this.svSettings.sgSettings;

  protected readonly aThemeOptions = [
    { value: 'system', labelKey: 'themeSystem' },
    { value: 'light', labelKey: 'themeLight' },
    { value: 'dark', labelKey: 'themeDark' },
  ] as const;
  protected readonly nShortestInterval = SHORTEST_UPDATE_INTERVAL;
  protected readonly nLongestInterval = LONGEST_UPDATE_INTERVAL;
  protected readonly isApiKeyOffered = API_ENDPOINT_PATHS.updateRiotApiKey !== '';
  protected readonly isRegionOffered = isRegionUsed();
  protected readonly aRegionClusters = REGION_CLUSTERS;
  protected readonly aNumericSettings: {
    name: NumericSettingName;
    options: number[];
  }[] = [
    { name: 'recentMatchCount', options: [5, 10, 20] },
    {
      name: 'baselineMatchCount',
      options: [10, 20, 30, 50],
    },
  ];

  protected changeTheme(evChange: Event): void {
    this.svSettings.changeSettings({
      colorTheme: (evChange.target as HTMLSelectElement).value as ColorTheme,
    });
  }

  protected changeRegion(evChange: Event): void {
    this.svSettings.changeSettings({
      regionCluster: (evChange.target as HTMLSelectElement).value as RegionCluster,
    });
  }

  protected changeNumericSetting(tName: NumericSettingName, evChange: Event): void {
    this.svSettings.changeSettings({
      [tName]: Number((evChange.target as HTMLSelectElement).value),
    });
  }

  protected changeUpdateInterval(evChange: Event): void {
    const elInput = evChange.target as HTMLInputElement;
    const nSeconds = readTypedInterval(elInput.value);
    elInput.value = String(nSeconds); // Shows the limit that was applied, if any
    this.svSettings.changeSettings({ updateIntervalSeconds: nSeconds });
  }

  protected deleteEverythingAndRestart(): void {
    this.svStorage.deleteEverythingFromThisApp();
    this.svPlayers.removeEveryPlayer(); // Otherwise the backend would bring them back
    location.assign('/');
  }
}
