import { Component } from '@angular/core';
import { ChampionPortraitComponent } from '../portrait/champion-portrait.component';
import { pickRandomChampions } from '../find-champion';

const ROW_COUNT = 7;
const CHAMPIONS_PER_ROW = 12;

// Decorative rows of portraits that slide sideways without end. Each row is drawn twice in a
// line: when the first copy leaves, the second is in its exact place.
@Component({
  selector: 'app-champion-moving-wall',
  imports: [ChampionPortraitComponent],
  template: `
    @for (aRow of aRows; track $index) {
      <div class="wall-row">
        @for (oChampion of aRow; track $index) {
          <app-champion-portrait [championName]="oChampion.id" />
        }
      </div>
    }
  `,
  styleUrl: './champion-moving-wall.component.css',
  host: { 'aria-hidden': 'true' },
})
export class ChampionMovingWallComponent {
  protected readonly aRows = createDoubledRows();
}

function createDoubledRows() {
  const aChampions = pickRandomChampions(ROW_COUNT * CHAMPIONS_PER_ROW);
  return Array.from({ length: ROW_COUNT }, (bUnusedValue, nRow) => {
    const aRow = aChampions.slice(nRow * CHAMPIONS_PER_ROW, (nRow + 1) * CHAMPIONS_PER_ROW);
    return [...aRow, ...aRow];
  });
}
