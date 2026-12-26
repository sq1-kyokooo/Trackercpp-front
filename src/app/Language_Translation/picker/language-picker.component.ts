import { Component, inject } from '@angular/core';
import { LANGUAGE_OPTIONS, LanguageCode } from '../language.config';
import { LanguageService } from '../language.service';

@Component({
  selector: 'app-language-picker',
  template: `
    <label>
      <span class="visually-hidden">{{ svLanguage.cpTexts().shell.language }}</span>
      <select (change)="changeLanguage($event)">
        @for (oOption of aLanguageOptions; track oOption.code) {
          <option
            [value]="oOption.code"
            [lang]="oOption.code"
            [selected]="oOption.code === svLanguage.cpLanguage()"
          >
            {{ oOption.name }}
          </option>
        }
      </select>
    </label>
  `,
})
export class LanguagePickerComponent {
  protected readonly svLanguage = inject(LanguageService);
  protected readonly aLanguageOptions = LANGUAGE_OPTIONS;

  protected changeLanguage(evChange: Event): void {
    this.svLanguage.changeLanguage((evChange.target as HTMLSelectElement).value as LanguageCode);
  }
}
