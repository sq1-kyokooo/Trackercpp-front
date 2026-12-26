import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { findChampion, listSplashArtUrls } from '../find-champion';

// Large art behind a heading. It fades in once loaded and then drifts slowly. If it cannot
// be loaded, the dark background of the parent stays.
@Component({
  selector: 'app-champion-splash-art',
  template: `
    @for (tImageUrl of cpCurrentUrl(); track tImageUrl) {
      <img
        [src]="tImageUrl"
        alt=""
        [class.is-loaded]="sgLoadedUrl() === tImageUrl"
        (load)="sgLoadedUrl.set(tImageUrl)"
        (error)="sgFailedCount.set(sgFailedCount() + 1)"
      />
    }
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      overflow: hidden;
    }
    img {
      position: absolute;
      top: 0;
      right: 0;
      width: 72%;
      height: 100%;
      object-fit: cover;
      object-position: 50% 22%;
      opacity: 0;
      mask-image: linear-gradient(to right, transparent, #000 55%);
      transition: opacity 700ms ease-out;
      animation: drift 24s ease-in-out infinite alternate;
    }
    img.is-loaded {
      opacity: 1;
    }
    @keyframes drift {
      from {
        transform: scale(1.02);
      }
      to {
        transform: scale(1.12) translate(-1.5%, 1.5%);
      }
    }
    @media (max-width: 760px) {
      img {
        width: 100%;
        mask-image: none;
      }
      img.is-loaded {
        opacity: 0.38;
      }
    }
  `,
})
export class ChampionSplashArtComponent {
  readonly sgChampionName = input.required<string | null>({ alias: 'championName' });

  protected readonly sgLoadedUrl = signal<string | null>(null);
  protected readonly sgFailedCount = linkedSignal<string | null, number>({
    source: this.sgChampionName,
    computation: () => 0,
  });
  // A list of zero or one, so that a new champion creates a new image and fades in again.
  protected readonly cpCurrentUrl = computed(() => {
    const oChampion = findChampion(this.sgChampionName());
    if (!oChampion) return [];
    return listSplashArtUrls(oChampion).slice(this.sgFailedCount(), this.sgFailedCount() + 1);
  });
}
