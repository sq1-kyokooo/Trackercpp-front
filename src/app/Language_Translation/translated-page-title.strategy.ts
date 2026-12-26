import { Injectable, effect, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { LanguageService } from './language.service';
import type { PageTitleKey } from './texts/app-texts.model';

// Routes give a key ('trends'), not a text. The browser tab follows the language too.
@Injectable({ providedIn: 'root' })
export class TranslatedPageTitleStrategy extends TitleStrategy {
  private readonly svLanguage = inject(LanguageService);
  private readonly svTitle = inject(Title);
  private readonly sgTitleKey = signal<PageTitleKey | null>(null);

  constructor() {
    super();
    effect(() => {
      const tTitleKey = this.sgTitleKey();
      if (tTitleKey === null) return;
      this.svTitle.setTitle(`${this.svLanguage.cpTexts().pageTitles[tTitleKey]} · Lol Traker`);
    });
  }

  override updateTitle(oSnapshot: RouterStateSnapshot): void {
    this.sgTitleKey.set((this.buildTitle(oSnapshot) as PageTitleKey | undefined) ?? null);
  }
}
