import { Injectable, signal } from '@angular/core';
import type { TranslatableText } from '../Language_Translation/texts/app-texts.model';
import { STORAGE_KEY_PREFIX } from './storage-keys.config';

// Everything the app remembers goes through here, into the browser's localStorage.
@Injectable({ providedIn: 'root' })
export class BrowserStorageService {
  private readonly sgStorageError = signal<TranslatableText | null>(null);
  readonly sgLastStorageError = this.sgStorageError.asReadonly();

  readStoredValue<StoredValue>(tKey: string, oFallbackValue: StoredValue): StoredValue {
    const tStoredJson = localStorage.getItem(tKey);
    if (tStoredJson === null) return oFallbackValue;
    try {
      return JSON.parse(tStoredJson) as StoredValue;
    } catch {
      this.sgStorageError.set(({ errors }) => errors.storageDamaged);
      return oFallbackValue;
    }
  }

  // Returns whether it was saved. When it was not, the previous value stays.
  saveValue(tKey: string, oValue: unknown): boolean {
    try {
      localStorage.setItem(tKey, JSON.stringify(oValue));
      this.sgStorageError.set(null);
      return true;
    } catch {
      this.sgStorageError.set(({ errors }) => errors.storageFull);
      return false;
    }
  }

  deleteStoredValue(tKey: string): void {
    localStorage.removeItem(tKey);
  }

  deleteEverythingFromThisApp(): void {
    const aAppKeys = Object.keys(localStorage).filter((tKey) =>
      tKey.startsWith(STORAGE_KEY_PREFIX),
    );
    aAppKeys.forEach((tKey) => localStorage.removeItem(tKey));
  }
}
