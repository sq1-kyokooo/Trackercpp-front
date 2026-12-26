import { Injectable, inject, signal } from '@angular/core';
import { AppSettingsService } from '../App_Settings/app-settings.service';
import { BrowserStorageService } from '../Browser_Storage/browser-storage.service';
import { STORAGE_KEYS } from '../Browser_Storage/storage-keys.config';
import { drawImageOnCanvas, openImageFile } from '../Image_Upload/read-image-file';
import type { TranslatableText } from '../Language_Translation/texts/app-texts.model';

const LONGEST_SIDES_TO_TRY = [2560, 1920, 1440, 1000];
const MAXIMUM_DATA_URL_LENGTH = 1_200_000;
const IMAGE_QUALITY = 0.85;

// The player's own background image. It replaces the color or champion image, and they replace it.
@Injectable({ providedIn: 'root' })
export class UploadedBackgroundService {
  private readonly svStorage = inject(BrowserStorageService);
  private readonly svSettings = inject(AppSettingsService);

  private readonly sgCurrentImageUrl = signal(
    this.svStorage.readStoredValue<string | null>(STORAGE_KEYS.uploadedBackground, null),
  );
  readonly sgImageUrl = this.sgCurrentImageUrl.asReadonly();

  // Returns the reason when the file cannot be used. The previous background stays in that case.
  async useImageFile(oFile: File): Promise<TranslatableText | null> {
    const oImage = await openImageFile(oFile);
    if (oImage === null) return ({ errors }) => errors.unreadableImage;
    const tImageUrl = reduceToFit(oImage);
    if (tImageUrl === null) return ({ errors }) => errors.imageTooLarge;
    if (!this.svStorage.saveValue(STORAGE_KEYS.uploadedBackground, tImageUrl)) {
      return ({ errors }) => errors.storageFull;
    }
    this.svSettings.changeSettings({ backgroundColor: null, backgroundImageName: null });
    this.sgCurrentImageUrl.set(tImageUrl);
    return null;
  }

  deleteImage(): void {
    if (this.sgCurrentImageUrl() === null) return;
    this.svStorage.deleteStoredValue(STORAGE_KEYS.uploadedBackground);
    this.sgCurrentImageUrl.set(null);
  }
}

function reduceToFit(oImage: ImageBitmap): string | null {
  for (const nLongestSide of LONGEST_SIDES_TO_TRY) {
    const elCanvas = drawImageOnCanvas(oImage, nLongestSide);
    // Browsers that cannot write WebP answer with a PNG, which is too large for a photo.
    const tWebp = elCanvas.toDataURL('image/webp', IMAGE_QUALITY);
    const tImageUrl = tWebp.startsWith('data:image/webp')
      ? tWebp
      : elCanvas.toDataURL('image/jpeg', IMAGE_QUALITY);
    if (tImageUrl.length <= MAXIMUM_DATA_URL_LENGTH) return tImageUrl;
  }
  return null;
}
