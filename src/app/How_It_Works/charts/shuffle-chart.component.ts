import { Component, computed, inject, input } from '@angular/core';
import { LanguageService } from '../../Language_Translation/language.service';
import { TranslatedLabelsService } from '../../Language_Translation/translated-labels.service';
import { MetricTrend } from '../../Performance_Trends/calculation/calculate-trends';
import { ShuffleResult } from '../../Performance_Trends/calculation/shuffle-matches';
import { groupDifferences } from './group-differences';

const GROUP_COUNT = 31;

// The changes that luck alone produced, with the player's own change marked over them.
@Component({
  selector: 'app-shuffle-chart',
  template: `
    @let oTexts = svLanguage.cpTexts().howItWorks;
    <p class="legend text-soft">
      <span><i class="zone-sample"></i>{{ oTexts.luckZone }}</span>
      <span><i class="own-sample" [class]="sgTrend().verdict"></i>{{ oTexts.yourChange }}</span>
    </p>
    <div class="plot" role="img" [attr.aria-label]="oTexts.luckChart">
      <span
        class="zone"
        [style.left.%]="cpZone().left"
        [style.width.%]="100 - cpZone().left * 2"
      ></span>
      @for (oGroup of cpGroups(); track $index) {
        <span class="group" [title]="oGroup.description">
          <span [style.height.%]="oGroup.heightPercent"></span>
        </span>
      }
      <span class="own" [class]="sgTrend().verdict" [style.left.%]="cpOwnLeft()"></span>
    </div>
    <div class="axis text-soft" aria-hidden="true">
      @for (oTick of cpTicks(); track $index) {
        <span [style.left.%]="oTick.left">{{ oTick.text }}</span>
      }
    </div>
    <details>
      <summary>{{ oTexts.showNumbers }}</summary>
      <table>
        <thead>
          <tr>
            <th scope="col">{{ svLanguage.cpTexts().charts.change }}</th>
            <th scope="col">{{ oTexts.shuffleCount }}</th>
          </tr>
        </thead>
        <tbody>
          @for (oGroup of cpGroups(); track $index) {
            @if (oGroup.count > 0) {
              <tr>
                <td>{{ oGroup.rangeText }}</td>
                <td>{{ oGroup.count }}</td>
              </tr>
            }
          }
        </tbody>
      </table>
    </details>
  `,
  styleUrl: './shuffle-chart.component.css',
})
export class ShuffleChartComponent {
  protected readonly svLanguage = inject(LanguageService);
  private readonly svLabels = inject(TranslatedLabelsService);

  readonly sgTrend = input.required<MetricTrend>({ alias: 'trend' });
  readonly sgShuffles = input.required<ShuffleResult>({ alias: 'shuffles' });

  private readonly cpOwnDifference = computed(
    () => this.sgTrend().recentAverage - this.sgTrend().baselineAverage,
  );
  private readonly cpRawGroups = computed(() =>
    groupDifferences(this.sgShuffles().differences, this.cpOwnDifference(), GROUP_COUNT),
  );
  private readonly cpLimit = computed(() => this.cpRawGroups().at(-1)!.end);

  protected readonly cpGroups = computed(() => {
    const aGroups = this.cpRawGroups();
    const nHighestCount = Math.max(...aGroups.map(({ count }) => count));
    const { shuffleCount } = this.svLanguage.cpTexts().howItWorks;
    return aGroups.map(({ start, end, count }) => {
      const tRange = `${this.formatDifference(start)} / ${this.formatDifference(end)}`;
      return {
        count,
        rangeText: tRange,
        description: `${tRange}\n${shuffleCount}: ${count}`,
        heightPercent: (count / nHighestCount) * 100,
      };
    });
  });
  protected readonly cpZone = computed(() => ({
    left: Math.max(0, this.convertToLeftPercent(-this.sgShuffles().usualDifference)),
  }));
  protected readonly cpOwnLeft = computed(() => this.convertToLeftPercent(this.cpOwnDifference()));
  protected readonly cpTicks = computed(() =>
    [-1, -0.5, 0, 0.5, 1].map((nShare) => ({
      left: 50 + nShare * 50,
      text: this.formatDifference(nShare * this.cpLimit()),
    })),
  );

  private convertToLeftPercent(nDifference: number): number {
    return 50 + (nDifference / this.cpLimit()) * 50;
  }

  private formatDifference(nDifference: number): string {
    return this.svLabels.formatPreciseChange(this.sgTrend().metric, nDifference);
  }
}
