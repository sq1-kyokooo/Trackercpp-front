import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AppSettingsService } from '../../App_Settings/app-settings.service';
import { listChampions } from '../../Champion_Gallery/find-champion';
import { ChampionPortraitComponent } from '../../Champion_Gallery/portrait/champion-portrait.component';
import { LanguageService } from '../../Language_Translation/language.service';
import type { TranslatableText } from '../../Language_Translation/texts/app-texts.model';
import { ImageFileButtonComponent } from '../../Shared_Ui/image-file-button.component';
import { ChampionBackground, buildThumbnailUrl } from '../champion-background.model';
import { SOLID_COLORS } from '../solid-colors.config';
import { searchBackgrounds } from '../search-backgrounds';
import { UploadedBackgroundService } from '../uploaded-background.service';

const CATALOG_URL = 'champion_backgrounds.json';
const BACKGROUNDS_PER_PAGE = 24;

// A solid color, the player's own image or a champion's. Two ways to find a champion image: choose a champion and then a skin, or type part of a name.
@Component({
  selector: 'app-background-picker',
  imports: [ChampionPortraitComponent, ImageFileButtonComponent],
  templateUrl: './background-picker.component.html',
  styleUrl: './background-picker.component.css',
})
export class BackgroundPickerComponent {
  private readonly svHttp = inject(HttpClient);
  private readonly svSettings = inject(AppSettingsService);
  private readonly svUploadedBackground = inject(UploadedBackgroundService);
  protected readonly svLanguage = inject(LanguageService);

  protected readonly sgUploadedUrl = this.svUploadedBackground.sgImageUrl;
  protected readonly sgUploadProblem = signal<TranslatableText | null>(null);

  private readonly sgCatalog = signal<ChampionBackground[]>([]);
  protected readonly sgHasCatalogFailed = signal(false);
  protected readonly sgTypedText = signal('');
  protected readonly sgChosenChampionId = signal<string | null>(null);
  protected readonly buildThumbnailUrl = buildThumbnailUrl;

  protected readonly aSolidColors = SOLID_COLORS;
  protected readonly cpSelectedColor = computed(() => this.svSettings.sgSettings().backgroundColor);
  protected readonly cpHasCustomColor = computed(
    () =>
      this.cpSelectedColor() !== null &&
      !SOLID_COLORS.some(({ value }) => value === this.cpSelectedColor()),
  );
  protected readonly cpSelectedImageName = computed(
    () => this.svSettings.sgSettings().backgroundImageName,
  );
  protected readonly cpSelectedBackground = computed(
    () =>
      this.sgCatalog().find(({ imageName }) => imageName === this.cpSelectedImageName()) ?? null,
  );

  protected readonly cpIsSearching = computed(() => this.sgTypedText().trim() !== '');
  protected readonly cpChampions = computed(() => {
    const { localeCode } = this.svLanguage.cpTexts();
    const tLanguage = this.svLanguage.cpLanguage();
    return listChampions()
      .map(({ id, names }) => ({ id, name: names[tLanguage] }))
      .sort((oFirst, oSecond) => oFirst.name.localeCompare(oSecond.name, localeCode));
  });
  protected readonly cpFoundBackgrounds = computed(() =>
    this.cpIsSearching()
      ? searchBackgrounds(this.sgCatalog(), this.sgTypedText(), this.svLanguage.cpLanguage())
      : this.sgCatalog().filter(({ championId }) => championId === this.sgChosenChampionId()),
  );

  private readonly sgVisibleCount = linkedSignal<ChampionBackground[], number>({
    source: this.cpFoundBackgrounds,
    computation: () => BACKGROUNDS_PER_PAGE,
  });
  protected readonly cpVisibleBackgrounds = computed(() =>
    this.cpFoundBackgrounds().slice(0, this.sgVisibleCount()),
  );
  protected readonly cpHiddenCount = computed(
    () => this.cpFoundBackgrounds().length - this.cpVisibleBackgrounds().length,
  );

  constructor() {
    void this.loadCatalog();
  }

  protected async useImageFile(oFile: File): Promise<void> {
    this.sgUploadProblem.set(await this.svUploadedBackground.useImageFile(oFile));
  }

  protected chooseColor(tColor: string): void {
    this.forgetUploadedImage();
    this.svSettings.changeSettings({ backgroundColor: tColor, backgroundImageName: null });
  }

  protected chooseImage(tImageName: string): void {
    this.forgetUploadedImage();
    this.svSettings.changeSettings({ backgroundColor: null, backgroundImageName: tImageName });
  }

  protected removeBackground(): void {
    this.forgetUploadedImage();
    this.svSettings.changeSettings({ backgroundColor: null, backgroundImageName: null });
  }

  protected showMoreBackgrounds(): void {
    this.sgVisibleCount.update((nCount) => nCount + BACKGROUNDS_PER_PAGE);
  }

  private forgetUploadedImage(): void {
    this.sgUploadProblem.set(null);
    this.svUploadedBackground.deleteImage();
  }

  private async loadCatalog(): Promise<void> {
    try {
      this.sgCatalog.set(await firstValueFrom(this.svHttp.get<ChampionBackground[]>(CATALOG_URL)));
    } catch {
      this.sgHasCatalogFailed.set(true);
    }
  }
}
