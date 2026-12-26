import { Component, inject, signal } from '@angular/core';
import { AppSettingsService } from '../../App_Settings/app-settings.service';
import { LanguageService } from '../../Language_Translation/language.service';
import type { TranslatableText } from '../../Language_Translation/texts/app-texts.model';
import { ImageFileButtonComponent } from '../../Shared_Ui/image-file-button.component';
import { FRAME_SIZE_LIMITS, PanelFrameService } from '../panel-frame.service';

// The panels of this same page show the result, so there is no separate preview.
@Component({
  selector: 'app-panel-frame-picker',
  imports: [ImageFileButtonComponent],
  template: `
    @let oTexts = svLanguage.cpTexts();
    <h2 id="panel-frame-title">{{ oTexts.panelFrame.title }}</h2>
    <p class="text-soft">{{ oTexts.panelFrame.help }}</p>
    <div class="action-row">
      <app-image-file-button
        acceptedTypes="image/png"
        [label]="svFrame.sgFrame() ? oTexts.panelFrame.change : oTexts.panelFrame.upload"
        (fileChosen)="useFile($event)"
      />
      @if (svFrame.sgFrame()) {
        <button type="button" class="button button-quiet" (click)="removeFrame()">
          {{ oTexts.panelFrame.remove }}
        </button>
      }
    </div>
    @if (sgProblem(); as describeProblem) {
      <p role="alert">{{ describeProblem(oTexts) }}</p>
    }
    @if (svFrame.sgFrame()) {
      <label class="field">
        {{ oTexts.panelFrame.size }}
        <input
          type="range"
          [min]="oLimits.minimum"
          [max]="oLimits.maximum"
          [value]="svSettings.sgSettings().panelFrameSize"
          (input)="svSettings.changeSettings({ panelFrameSize: elSize.valueAsNumber })"
          #elSize
        />
      </label>
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 16px;
    }
    .action-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .field {
      width: min(100%, 420px);
    }
    input {
      width: 100%;
      padding: 0;
      border: 0;
      background: none;
      accent-color: var(--color-button);
    }
  `,
})
export class PanelFramePickerComponent {
  protected readonly svFrame = inject(PanelFrameService);
  protected readonly svSettings = inject(AppSettingsService);
  protected readonly svLanguage = inject(LanguageService);
  protected readonly sgProblem = signal<TranslatableText | null>(null);
  protected readonly oLimits = FRAME_SIZE_LIMITS;

  protected async useFile(oFile: File): Promise<void> {
    const describeProblem = await this.svFrame.useFrameFile(oFile);
    this.sgProblem.set(describeProblem);
  }

  protected removeFrame(): void {
    this.sgProblem.set(null);
    this.svFrame.removeFrame();
  }
}
