import { Component, inject, input, output, signal } from '@angular/core';
import { LanguageService } from '../Language_Translation/language.service';

// Destructive actions ask once more, in the same place, before running.
@Component({
  selector: 'app-confirm-button',
  template: `
    @if (sgIsAskingToConfirm()) {
      <button type="button" class="button" (click)="confirmAction()">{{ sgConfirmLabel() }}</button>
      <button type="button" class="button button-quiet" (click)="sgIsAskingToConfirm.set(false)">
        {{ svLanguage.cpTexts().common.cancel }}
      </button>
    } @else {
      <button type="button" class="button button-quiet" (click)="sgIsAskingToConfirm.set(true)">
        {{ sgLabel() }}
      </button>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
  `,
})
export class ConfirmButtonComponent {
  protected readonly svLanguage = inject(LanguageService);
  readonly sgLabel = input.required<string>({ alias: 'label' });
  readonly sgConfirmLabel = input.required<string>({ alias: 'confirmLabel' });
  readonly evConfirmed = output<void>({ alias: 'confirmed' });
  protected readonly sgIsAskingToConfirm = signal(false);

  protected confirmAction(): void {
    this.sgIsAskingToConfirm.set(false);
    this.evConfirmed.emit();
  }
}
