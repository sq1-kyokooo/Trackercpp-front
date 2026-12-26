import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { BackendApiService } from '../Api_Connection/backend-api.service';
import { describeApiErrorForUser } from '../Api_Connection/describe-api-error';
import type { TranslatableText } from '../Language_Translation/texts/app-texts.model';
import { UpdateMatchesService } from '../Match_Managment/update/update-matches.service';
import { SavedPlayersService } from '../User_Managment/saved-players.service';
import { readTypedApiKey } from './riot-api-key.config';

export interface ApiKeyStatus {
  isRunning: boolean;
  isError: boolean;
  message: TranslatableText;
}

// The key only passes through here: the backend keeps it, and the browser never stores it.
@Injectable({ providedIn: 'root' })
export class RiotApiKeyService {
  private readonly svApi = inject(BackendApiService);
  private readonly svPlayers = inject(SavedPlayersService);
  private readonly svUpdate = inject(UpdateMatchesService);

  private readonly sgStatus = signal<ApiKeyStatus | null>(null);
  readonly sgKeyStatus = this.sgStatus.asReadonly();

  // Returns whether the backend saved it, which does not mean that Riot accepts it.
  async saveApiKey(tTyped: string): Promise<boolean> {
    if (this.sgStatus()?.isRunning) return false;
    const tApiKey = readTypedApiKey(tTyped);
    if (tApiKey === null) {
      this.showStatus(({ apiKey }) => apiKey.notAKey, { isError: true });
      return false;
    }

    this.showStatus(({ apiKey }) => apiKey.saving, { isRunning: true });
    try {
      await this.svApi.sendApiKey(tApiKey);
    } catch (eSave) {
      this.showStatus(describeSaveError(eSave), { isError: true });
      return false;
    }
    void this.tryKeyWithActivePlayer();
    return true;
  }

  // The backend saves any key without asking Riot, so an update is what tells if it works.
  private async tryKeyWithActivePlayer(): Promise<void> {
    const oPlayer = this.svPlayers.cpActivePlayer();
    if (oPlayer === null || oPlayer.isSample) {
      this.showStatus(({ apiKey }) => apiKey.savedNotTried);
      return;
    }

    this.showStatus(({ apiKey }) => apiKey.trying, { isRunning: true });
    await this.svUpdate.downloadNewMatches(oPlayer);
    const oUpdate = this.svUpdate.sgUpdateStatus();
    if (oUpdate === null || oUpdate.isRunning) {
      this.showStatus(({ apiKey }) => apiKey.saved); // Another update was already going on
      return;
    }
    this.showStatus(
      (oTexts) =>
        oTexts.apiKey.joinSentences(
          oUpdate.isError ? oTexts.apiKey.saved : oTexts.apiKey.works,
          oUpdate.message(oTexts),
        ),
      { isError: oUpdate.isError },
    );
  }

  private showStatus(message: TranslatableText, oChanges: Partial<ApiKeyStatus> = {}): void {
    this.sgStatus.set({ isRunning: false, isError: false, message, ...oChanges });
  }
}

// Riot takes no part in this request, so its usual meaning of a 404 would be misleading.
function describeSaveError(eSave: unknown): TranslatableText {
  if (eSave instanceof HttpErrorResponse && eSave.status === 404) {
    return ({ apiKey }) => apiKey.backendOutdated;
  }
  return describeApiErrorForUser(eSave);
}
