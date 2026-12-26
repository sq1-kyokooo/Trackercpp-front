import { Component, computed, input, linkedSignal } from '@angular/core';
import { buildPortraitUrl, findChampion } from '../find-champion';

export type PortraitRing = 'win' | 'loss' | 'none';

// Decorative: the champion's name is always written next to it. Without a known champion or
// image it shows a question mark. Set the size with --portrait-size.
@Component({
  selector: 'app-champion-portrait',
  template: `
    @if (cpImageUrl(); as tImageUrl) {
      <img [src]="tImageUrl" alt="" (error)="sgHasImageFailed.set(true)" />
    } @else {
      <span aria-hidden="true">?</span>
    }
  `,
  styleUrl: './champion-portrait.component.css',
  host: { '[class]': 'sgRing()' },
})
export class ChampionPortraitComponent {
  readonly sgChampionName = input.required<string | null>({ alias: 'championName' });
  readonly sgRing = input<PortraitRing>('none', { alias: 'ring' });

  protected readonly sgHasImageFailed = linkedSignal<string | null, boolean>({
    source: this.sgChampionName,
    computation: () => false,
  });
  protected readonly cpImageUrl = computed(() => {
    const oChampion = findChampion(this.sgChampionName());
    return oChampion && !this.sgHasImageFailed() ? buildPortraitUrl(oChampion) : null;
  });
}
