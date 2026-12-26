import { strToU8, zipSync } from 'fflate';

export type ExcelCell = string | number | Date | null;

export interface ExcelSheet {
  name: string; // Up to 31 characters, without [ ] : * ? / \
  columnWidths: number[]; // In characters
  rows: ExcelCell[][]; // The first one is the header
}

const XML_START = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const MAIN_NAMESPACE = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const RELATIONSHIPS_NAMESPACE =
  'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PACKAGE_NAMESPACE = 'http://schemas.openxmlformats.org/package/2006';
const CONTENT_TYPE_START = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

// Positions in the cellXfs list of STYLES_XML.
const STYLE = { text: 0, header: 1, date: 2 };
const STYLES_XML = `${XML_START}<styleSheet xmlns="${MAIN_NAMESPACE}"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd\\ hh:mm"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

const MILLISECONDS_PER_DAY = 86_400_000;
const EXCEL_DAY_OF_1970 = 25_569; // Excel counts days since 1900

// An .xlsx is a zip with XML files inside.
export function createExcelFile(aSheets: ExcelSheet[]): Uint8Array<ArrayBuffer> {
  const mFiles: Record<string, string> = {
    '[Content_Types].xml': buildContentTypesXml(aSheets),
    '_rels/.rels': buildRelationshipsXml([['officeDocument', 'xl/workbook.xml']]),
    'xl/workbook.xml': buildWorkbookXml(aSheets),
    'xl/_rels/workbook.xml.rels': buildRelationshipsXml([
      ...aSheets.map((bSheet, nIndex) => ['worksheet', `worksheets/sheet${nIndex + 1}.xml`]),
      ['styles', 'styles.xml'],
    ]),
    'xl/styles.xml': STYLES_XML,
  };
  aSheets.forEach((oSheet, nIndex) => {
    mFiles[`xl/worksheets/sheet${nIndex + 1}.xml`] = buildSheetXml(oSheet);
  });
  return zipSync(
    Object.fromEntries(Object.entries(mFiles).map(([tPath, tXml]) => [tPath, strToU8(tXml)])),
  );
}

function buildContentTypesXml(aSheets: ExcelSheet[]): string {
  const tSheets = aSheets
    .map(
      (bSheet, nIndex) =>
        `<Override PartName="/xl/worksheets/sheet${nIndex + 1}.xml" ContentType="${CONTENT_TYPE_START}.worksheet+xml"/>`,
    )
    .join('');
  return `${XML_START}<Types xmlns="${PACKAGE_NAMESPACE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CONTENT_TYPE_START}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CONTENT_TYPE_START}.styles+xml"/>${tSheets}</Types>`;
}

function buildRelationshipsXml(aRelationships: string[][]): string {
  const tRelationships = aRelationships
    .map(
      ([tType, tTarget], nIndex) =>
        `<Relationship Id="rId${nIndex + 1}" Type="${RELATIONSHIPS_NAMESPACE}/${tType}" Target="${tTarget}"/>`,
    )
    .join('');
  return `${XML_START}<Relationships xmlns="${PACKAGE_NAMESPACE}/relationships">${tRelationships}</Relationships>`;
}

function buildWorkbookXml(aSheets: ExcelSheet[]): string {
  const tSheets = aSheets
    .map(
      ({ name }, nIndex) =>
        `<sheet name="${escapeXml(name)}" sheetId="${nIndex + 1}" r:id="rId${nIndex + 1}"/>`,
    )
    .join('');
  return `${XML_START}<workbook xmlns="${MAIN_NAMESPACE}" xmlns:r="${RELATIONSHIPS_NAMESPACE}"><sheets>${tSheets}</sheets></workbook>`;
}

function buildSheetXml({ columnWidths, rows }: ExcelSheet): string {
  const tColumns = columnWidths
    .map(
      (nWidth, nIndex) =>
        `<col min="${nIndex + 1}" max="${nIndex + 1}" width="${nWidth}" customWidth="1"/>`,
    )
    .join('');
  const tRows = rows
    .map((aCells, nIndex) => {
      const tCells = aCells
        .map((oCell, nColumn) =>
          buildCellXml(oCell, `${nameColumn(nColumn)}${nIndex + 1}`, nIndex === 0),
        )
        .join('');
      return `<row r="${nIndex + 1}">${tCells}</row>`;
    })
    .join('');
  // The pane keeps the header visible while scrolling.
  return `${XML_START}<worksheet xmlns="${MAIN_NAMESPACE}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${tColumns}</cols><sheetData>${tRows}</sheetData></worksheet>`;
}

function buildCellXml(oCell: ExcelCell, tPosition: string, isHeader: boolean): string {
  if (oCell === null) return '';
  if (typeof oCell === 'number') return `<c r="${tPosition}"><v>${oCell}</v></c>`;
  if (oCell instanceof Date) {
    return `<c r="${tPosition}" s="${STYLE.date}"><v>${convertToExcelDate(oCell)}</v></c>`;
  }
  const nStyle = isHeader ? STYLE.header : STYLE.text;
  return `<c r="${tPosition}" s="${nStyle}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(oCell)}</t></is></c>`;
}

// 0 -> A, 25 -> Z, 26 -> AA
export function nameColumn(nIndex: number): string {
  const tLastLetter = String.fromCharCode(65 + (nIndex % 26));
  return nIndex < 26 ? tLastLetter : nameColumn(Math.floor(nIndex / 26) - 1) + tLastLetter;
}

// Excel dates have no time zone, so the player's local time is written.
export function convertToExcelDate(oDate: Date): number {
  const nLocalMs = oDate.getTime() - oDate.getTimezoneOffset() * 60_000;
  return nLocalMs / MILLISECONDS_PER_DAY + EXCEL_DAY_OF_1970;
}

function escapeXml(tText: string): string {
  return tText
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '') // Not allowed in XML
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
