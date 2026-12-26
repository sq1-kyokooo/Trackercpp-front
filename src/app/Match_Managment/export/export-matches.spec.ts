import { TestBed } from '@angular/core/testing';
import { strFromU8, unzipSync } from 'fflate';
import { TEXTS_BY_LANGUAGE } from '../../Language_Translation/language.config';
import { LanguageService } from '../../Language_Translation/language.service';
import { SavedPlayersService } from '../../User_Managment/saved-players.service';
import { createSampleMatches, SAMPLE_PLAYER } from '../sample_data/create-sample-matches';
import { SavedMatchesService } from '../saved-matches.service';
import { convertToExcelDate, createExcelFile, nameColumn } from './create-excel-file';
import { ExportMatchesService, buildFileName } from './export-matches.service';

describe('export matches to Excel', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.inject(LanguageService).changeLanguage('es');
    TestBed.inject(SavedPlayersService).savePlayerAndMakeActive(SAMPLE_PLAYER);
  });

  function buildSheetsFor(nDurationSeconds: number) {
    const [oFirst, oSecond] = createSampleMatches(Date.now());
    const oMatch = { ...oFirst, durationSeconds: nDurationSeconds, creepScore: 200 };
    TestBed.inject(SavedMatchesService).addMatchesToPlayer(SAMPLE_PLAYER.puuid, [oMatch, oSecond]);
    return TestBed.inject(ExportMatchesService).buildSheets(SAMPLE_PLAYER);
  }

  it('writes one row per match, and explains every column in the guide', () => {
    const [oMatchesSheet, oGuideSheet] = buildSheetsFor(1500);
    const [aHeaders, aNewest] = oMatchesSheet.rows;
    expect(oMatchesSheet.rows.length).toBe(3);
    expect(new Set(aHeaders).size).toBe(aHeaders.length);
    expect(aNewest[aHeaders.indexOf('Duración (min)')]).toBe(25);
    expect(aNewest[aHeaders.indexOf('CS por minuto')]).toBe(8);
    expect(oGuideSheet.rows.map(([oTopic]) => oTopic)).toEqual(expect.arrayContaining(aHeaders));
  });

  it('leaves the metrics of a remake empty', () => {
    const [aHeaders, aRemake] = buildSheetsFor(120)[0].rows;
    expect(aRemake[aHeaders.indexOf('Resultado')]).toBe('Anulada');
    expect(aRemake[aHeaders.indexOf('CS')]).toBe(200);
    expect(aRemake.slice(-6)).toEqual([null, null, null, null, null, null]);
  });

  it('uses sheet names that Excel accepts, in every language', () => {
    for (const { matchExport } of Object.values(TEXTS_BY_LANGUAGE)) {
      for (const tName of [matchExport.matchesSheet, matchExport.guideSheet]) {
        expect(tName).toMatch(/^[^[\]:*?/\\]{1,31}$/);
      }
    }
  });

  it('escapes texts and removes characters that XML does not allow', () => {
    const oFile = createExcelFile([
      { name: 'A&B', columnWidths: [10], rows: [['<a> & "b"\u0001'], [1.5], [null]] },
    ]);
    const mFiles = unzipSync(oFile);
    const tSheet = strFromU8(mFiles['xl/worksheets/sheet1.xml']);
    expect(tSheet).toContain('&lt;a&gt; &amp; &quot;b&quot;</t>');
    expect(tSheet).toContain('<c r="A2"><v>1.5</v></c>');
    expect(strFromU8(mFiles['xl/workbook.xml'])).toContain('name="A&amp;B"');
  });

  it('names columns and converts dates like Excel', () => {
    expect([0, 25, 26, 51, 52, 701, 702].map(nameColumn)).toEqual([
      'A',
      'Z',
      'AA',
      'AZ',
      'BA',
      'ZZ',
      'AAA',
    ]);
    expect(convertToExcelDate(new Date(2024, 0, 1, 12))).toBe(45292.5);
  });

  it('keeps letters of any language in the file name', () => {
    const oDate = new Date(2026, 0, 5);
    expect(buildFileName('Mi ku/7#LAS', oDate)).toBe('lol-traker-Mi-ku-7-LAS-2026-01-05.xlsx');
    expect(buildFileName('隠し味#JP1', oDate)).toBe('lol-traker-隠し味-JP1-2026-01-05.xlsx');
  });
});
