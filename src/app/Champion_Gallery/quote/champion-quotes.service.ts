import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { LanguageCode } from '../../Language_Translation/language.config';
import { findChampion } from '../find-champion';
import { pickRandomIndex } from './pick-random-index';

const QUOTES_URL = 'champion_quotes.json';

export type ChampionQuote = Record<LanguageCode, string> & {
  author?: Record<LanguageCode, string>; // Only when somebody else says it about the champion
};

@Injectable({ providedIn: 'root' })
export class ChampionQuotesService {
  private readonly svHttp = inject(HttpClient);
  private readonly mLastIndexes = new Map<string, number>();
  private pQuotes: Promise<Record<string, ChampionQuote[]>> | null = null;

  // A different one from the last time, when the champion has several. Null if there is none.
  async pickRandomQuote(tChampionName: string | null): Promise<ChampionQuote | null> {
    const oChampion = findChampion(tChampionName);
    if (oChampion === null) return null;
    const aQuotes = (await this.loadQuotes())[oChampion.id] ?? [];
    if (aQuotes.length === 0) return null;
    const nIndex = pickRandomIndex(aQuotes.length, this.mLastIndexes.get(oChampion.id) ?? null);
    this.mLastIndexes.set(oChampion.id, nIndex);
    return aQuotes[nIndex];
  }

  // The quote is a decoration: if the file fails, the banner goes without it and tries next time.
  private async loadQuotes(): Promise<Record<string, ChampionQuote[]>> {
    this.pQuotes ??= firstValueFrom(this.svHttp.get<Record<string, ChampionQuote[]>>(QUOTES_URL));
    try {
      return await this.pQuotes;
    } catch {
      this.pQuotes = null;
      return {};
    }
  }
}
