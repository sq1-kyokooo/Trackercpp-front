import { TestBed } from '@angular/core/testing';
import { AppSettingsService } from '../App_Settings/app-settings.service';
import { AppFontService } from './app-font.service';

function findFontLinks(): string[] {
  return [...document.head.querySelectorAll('link[href^="font-"]')].map((elLink) =>
    elLink.getAttribute('href')!,
  );
}

describe('app font', () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.querySelectorAll('link[href^="font-"]').forEach((elLink) => elLink.remove());
  });

  it('starts with the classic font, which needs no extra file', () => {
    TestBed.inject(AppFontService);
    TestBed.tick();
    expect(document.documentElement.dataset['font']).toBe('classic');
    expect(findFontLinks()).toEqual([]);
  });

  it('loads a font once, however many times it is chosen', () => {
    TestBed.inject(AppFontService);
    const svSettings = TestBed.inject(AppSettingsService);
    for (const tFont of ['manga', 'classic', 'manga'] as const) {
      svSettings.changeSettings({ font: tFont });
      TestBed.tick();
    }
    expect(document.documentElement.dataset['font']).toBe('manga');
    expect(findFontLinks()).toEqual(['font-manga.css']);
  });

  it('knows when a font could not be loaded', () => {
    const svFont = TestBed.inject(AppFontService);
    svFont.loadFont('pixel');
    document.head.querySelector('link[href="font-pixel.css"]')!.dispatchEvent(new Event('error'));
    expect(svFont.sgFontsNotLoaded()).toEqual(['pixel']);
  });
});
