import { Component, input, output } from '@angular/core';

// A file input that looks like the other buttons.
@Component({
  selector: 'app-image-file-button',
  template: `
    <label class="button button-quiet">
      <input
        type="file"
        class="visually-hidden"
        [accept]="sgAcceptedTypes()"
        (change)="sendChosenFile(elFile)"
        #elFile
      />
      {{ sgLabel() }}
    </label>
  `,
  styles: `
    label {
      position: relative;
    }
    label:focus-within {
      outline: 2px solid var(--color-better);
      outline-offset: 2px;
    }
  `,
})
export class ImageFileButtonComponent {
  readonly sgLabel = input.required<string>({ alias: 'label' });
  readonly sgAcceptedTypes = input('image/*', { alias: 'acceptedTypes' });
  readonly evFileChosen = output<File>({ alias: 'fileChosen' });

  protected sendChosenFile(elFile: HTMLInputElement): void {
    const oFile = elFile.files?.[0];
    elFile.value = ''; // So the same file can be chosen again
    if (oFile) this.evFileChosen.emit(oFile);
  }
}
