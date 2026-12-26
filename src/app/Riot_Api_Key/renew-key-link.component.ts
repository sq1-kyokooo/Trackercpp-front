import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { describeRejectedApiKey } from '../Api_Connection/describe-api-error';
import { LanguageService } from '../Language_Translation/language.service';
import type { TranslatableText } from '../Language_Translation/texts/app-texts.model';

// Goes beside an error message, and only appears when that message is about the key.
@Component({
  selector: 'app-renew-key-link',
  imports: [RouterLink],
  template: `
    @if (message() === describeRejectedApiKey) {
      <a class="button button-quiet" routerLink="/settings">{{
        svLanguage.cpTexts().apiKey.renew
      }}</a>
    }
  `,
})
export class RenewKeyLinkComponent {
  protected readonly svLanguage = inject(LanguageService);
  readonly message = input<TranslatableText | null>();
  protected readonly describeRejectedApiKey = describeRejectedApiKey;
}
