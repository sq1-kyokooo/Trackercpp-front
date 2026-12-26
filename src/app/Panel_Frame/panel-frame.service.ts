import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import { AppSettingsService } from '../App_Settings/app-settings.service';
import { BrowserStorageService } from '../Browser_Storage/browser-storage.service';
import { STORAGE_KEYS } from '../Browser_Storage/storage-keys.config';
import { convertDataUrlToBlob } from '../Image_Upload/read-image-file';
import type { TranslatableText } from '../Language_Translation/texts/app-texts.model';
import type { FrameMeasures } from './measure-frame';
import { PanelFrame, readFrameFile } from './read-frame-file';

export const FRAME_SIZE_LIMITS = { minimum: 8, maximum: 160 };
const COMFORTABLE_EDGE = 10;
const LARGEST_FIRST_SIZE = 64;
const SIDE_NAMES = ['top', 'right', 'bottom', 'left'] as const;

// The player's own border for every panel. <html> carries its measures as CSS variables and
// data-panel-frame="visible"; styles.css draws it.
@Injectable({ providedIn: 'root' })
export class PanelFrameService {
  private readonly svStorage = inject(BrowserStorageService);
  private readonly svSettings = inject(AppSettingsService);
  private readonly elRoot = inject(DOCUMENT).documentElement;

  private readonly sgCurrentFrame = signal(
    this.svStorage.readStoredValue<PanelFrame | null>(STORAGE_KEYS.panelFrame, null),
  );
  readonly sgFrame = this.sgCurrentFrame.asReadonly();

  constructor() {
    effect((onCleanup) => {
      const oFrame = this.sgCurrentFrame();
      this.elRoot.dataset['panelFrame'] = oFrame === null ? 'none' : 'visible';
      if (oFrame === null) return;
      const tImageUrl = URL.createObjectURL(convertDataUrlToBlob(oFrame.imageDataUrl));
      this.elRoot.style.setProperty('--frame-image', `url("${tImageUrl}")`);
      this.writeMeasures(oFrame.measures);
      onCleanup(() => URL.revokeObjectURL(tImageUrl));
    });
    effect(() => {
      const nSize = this.svSettings.sgSettings().panelFrameSize;
      this.elRoot.style.setProperty('--frame-size', `${nSize}px`);
    });
  }

  // Returns the reason when the file cannot be used. The previous frame stays in that case.
  async useFrameFile(oFile: File): Promise<TranslatableText | null> {
    const oFrame = await readFrameFile(oFile);
    if (typeof oFrame === 'function') return oFrame;
    if (!this.svStorage.saveValue(STORAGE_KEYS.panelFrame, oFrame)) {
      return ({ errors }) => errors.storageFull;
    }
    this.svSettings.changeSettings({ panelFrameSize: chooseFirstSize(oFrame.measures) });
    this.sgCurrentFrame.set(oFrame);
    return null;
  }

  removeFrame(): void {
    this.svStorage.deleteStoredValue(STORAGE_KEYS.panelFrame);
    this.sgCurrentFrame.set(null);
  }

  private writeMeasures(oMeasures: FrameMeasures): void {
    const { slicePercents, sliceSizes, edgeThicknesses, cornerRadius } = oMeasures;
    const { style } = this.elRoot;
    style.setProperty(
      '--frame-slice',
      SIDE_NAMES.map((tSide) => `${slicePercents[tSide]}%`).join(' '),
    );
    for (const tSide of SIDE_NAMES) {
      style.setProperty(`--frame-${tSide}`, String(sliceSizes[tSide]));
      style.setProperty(`--frame-edge-${tSide}`, String(edgeThicknesses[tSide]));
    }
    style.setProperty('--frame-radius', String(cornerRadius));
  }
}

// Thin sides with large corners need a larger size than a plain line to look alike.
function chooseFirstSize({ edgeThicknesses }: FrameMeasures): number {
  const nThickestEdge = Math.max(...Object.values(edgeThicknesses));
  return Math.round(Math.min(LARGEST_FIRST_SIZE, COMFORTABLE_EDGE / nThickestEdge));
}
