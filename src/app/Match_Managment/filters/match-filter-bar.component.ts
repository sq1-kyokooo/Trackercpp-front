import { Component, inject } from '@angular/core';
import { LanguageService } from '../../Language_Translation/language.service';
import { TranslatedLabelsService } from '../../Language_Translation/translated-labels.service';
import { ALL_OPTIONS, MatchFiltersService } from './match-filters.service';

@Component({
  selector: 'app-match-filter-bar',
  template: `
    <label class="field">
      {{ svLanguage.cpTexts().filters.queue }}
      <select (change)="svFilters.selectQueue(readSelectedValue($event))">
        <option [value]="tAllOptions" [selected]="svFilters.cpSelectedQueue() === tAllOptions">
          {{ svLanguage.cpTexts().filters.all }}
        </option>
        @for (tQueue of svFilters.cpAvailableQueues(); track tQueue) {
          <option [value]="tQueue" [selected]="tQueue === svFilters.cpSelectedQueue()">
            {{ getQueueNameFromText(tQueue) }}
          </option>
        }
      </select>
    </label>
    <label class="field">
      {{ svLanguage.cpTexts().filters.position }}
      <select (change)="svFilters.selectPosition(readSelectedValue($event))">
        <option [value]="tAllOptions" [selected]="svFilters.cpSelectedPosition() === tAllOptions">
          {{ svLanguage.cpTexts().filters.all }}
        </option>
        @for (tPosition of svFilters.cpAvailablePositions(); track tPosition) {
          <option [value]="tPosition" [selected]="tPosition === svFilters.cpSelectedPosition()">
            {{ svLabels.getPositionName(tPosition) }}
          </option>
        }
      </select>
    </label>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
  `,
})
export class MatchFilterBarComponent {
  protected readonly svFilters = inject(MatchFiltersService);
  protected readonly tAllOptions = ALL_OPTIONS;
  protected readonly svLanguage = inject(LanguageService);
  protected readonly svLabels = inject(TranslatedLabelsService);

  protected getQueueNameFromText(tQueueId: string): string {
    return this.svLabels.getQueueName(Number(tQueueId));
  }

  protected readSelectedValue(evChange: Event): string {
    return (evChange.target as HTMLSelectElement).value;
  }
}
