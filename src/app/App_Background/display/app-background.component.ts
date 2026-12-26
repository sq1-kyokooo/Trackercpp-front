import { Component, DOCUMENT, computed, effect, inject, signal } from '@angular/core';
import { AppSettingsService } from '../../App_Settings/app-settings.service';
import { buildBackgroundUrl } from '../champion-background.model';
import { readImageColor } from '../find-dominant-color';
import { UploadedBackgroundService } from '../uploaded-background.service';

// The chosen image or color, still and behind every section. While it is on screen, <html> carries
// data-background="visible", and styles.css gives a surface to the texts that have none. It also
// carries --background-tint, the color that panels adapt to.
@Component({
  selector: 'app-background',
  host: { '[style.background-color]': 'cpColor()' },
  template: `
    @for (tImageUrl of cpImageUrls(); track tImageUrl) {
      <img
        crossorigin="anonymous"
        [src]="tImageUrl"
        alt=""
        [class.is-loaded]="sgLoadedUrl() === tImageUrl"
        (load)="showLoadedImage(tImageUrl, elImage)"
        #elImage
      />
    }
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: -1;
      overflow: hidden;
      pointer-events: none;
      transition: background-color 300ms ease-out;
    }
    /* Every image gets the same blur, uploaded or not. Riot's images are 1215 pixels wide, so large screens stretch them. The blur hides the
       pixels. The image is larger than the screen to keep its faded edges out of sight. */
    img {
      --blur-radius: 5px;
      position: absolute;
      inset: calc(var(--blur-radius) * -3);
      width: calc(100% + var(--blur-radius) * 6);
      height: calc(100% + var(--blur-radius) * 6);
      filter: blur(var(--blur-radius));
      object-fit: cover;
      object-position: 50% 25%;
      opacity: 0;
      transform: scale(1.06);
      transition:
        opacity 600ms ease-out,
        transform 1400ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    img.is-loaded {
      opacity: 1;
      transform: none;
    }
  `,
})
export class AppBackgroundComponent {
  private readonly svSettings = inject(AppSettingsService);
  private readonly svUploadedBackground = inject(UploadedBackgroundService);
  private readonly oDocument = inject(DOCUMENT);

  protected readonly sgLoadedUrl = signal<string | null>(null);
  private readonly sgImageColor = signal<string | null>(null);
  protected readonly cpColor = computed(() => this.svSettings.sgSettings().backgroundColor);
  // A list of zero or one, so that a new image is a new element and fades in.
  protected readonly cpImageUrls = computed(() => {
    const tUploadedUrl = this.svUploadedBackground.sgImageUrl();
    if (tUploadedUrl !== null) return [tUploadedUrl];
    const tImageName = this.svSettings.sgSettings().backgroundImageName;
    return tImageName === null ? [] : [buildBackgroundUrl(tImageName)];
  });

  constructor() {
    effect(() => {
      const isImageVisible = this.cpImageUrls().includes(this.sgLoadedUrl() ?? '');
      const { dataset, style } = this.oDocument.documentElement;
      dataset['background'] = isImageVisible || this.cpColor() !== null ? 'visible' : 'none';
      const tTint = isImageVisible ? this.sgImageColor() : this.cpColor();
      dataset['tint'] = tTint === null ? 'none' : 'visible';
      if (tTint !== null) style.setProperty('--background-tint', tTint);
    });
  }

  protected showLoadedImage(tImageUrl: string, elImage: HTMLImageElement): void {
    this.sgImageColor.set(readImageColor(elImage));
    this.sgLoadedUrl.set(tImageUrl);
  }
}
