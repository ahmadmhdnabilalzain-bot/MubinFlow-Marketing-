// A dataset as an XLSX workbook, written by hand (the format is a ZIP
// of XML): a summary sheet and one sheet per table. Numbers stay
// numbers; Arabic sheets are right to left.
import { zip } from "./zip";
import { say, sheetValue, show, type Cell, type Dataset, type Kind,
  type Lang } from "./model";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;",
  "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)
  // control characters are not allowed in XML 1.0
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

/** Style ids in `STYLES`: 0 plain, 1 head, 2 usd, 3 pct, 4 int, 5 title. */
const STYLE: Record<Kind, number> = { text: 0, date: 0, aed: 0, usd: 2,
  pct: 3, int: 4 };
const letter = (i: number): string => {
  let s = "";
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  }
  return s;
};

function cell(ref: string, v: string | number | null, style: number) {
  if (v === null || v === "") return `<c r="${ref}" s="${style}"/>`;
  const at = `<c r="${ref}" s="${style}"`;
  if (typeof v === "number") return `${at}><v>${v}</v></c>`;
  return `${at} t="inlineStr"><is><t xml:space="preserve">${esc(v)}`
    + "</t></is></c>";
}

type Row = { cells: [string | number | null, number][] };

function sheet(rows: Row[], widths: number[], rtl: boolean): string {
  const body = rows.map((r, y) => `<row r="${y + 1}">${r.cells
    .map(([v, s], x) => cell(`${letter(x)}${y + 1}`, v, s)).join("")}`
    + "</row>").join("");
  const cols = widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" `
    + `width="${Math.min(60, Math.max(10, w + 2))}" customWidth="1"/>`)
    .join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/`
    + `2006/main"><sheetViews><sheetView workbookViewId="0"`
    + `${rtl ? ' rightToLeft="1"' : ""}/></sheetViews><cols>${cols}`
    + `</cols><sheetData>${body}</sheetData></worksheet>`;
}

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
  + `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/`
  + `2006/main"><numFmts count="1"><numFmt numFmtId="164" `
  + `formatCode="&quot;$&quot;#,##0.0000"/></numFmts><fonts count="3">`
  + `<font><sz val="11"/><name val="Calibri"/></font><font><b/>`
  + `<sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/>`
  + `<name val="Calibri"/></font></fonts><fills count="3"><fill>`
  + `<patternFill patternType="none"/></fill><fill><patternFill `
  + `patternType="gray125"/></fill><fill><patternFill patternType="solid">`
  + `<fgColor rgb="FFE3F1EE"/></patternFill></fill></fills><borders `
  + `count="1"><border><left/><right/><top/><bottom/><diagonal/></border>`
  + `</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" `
  + `fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6">`
  + `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>`
  + `<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" `
  + `applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" `
  + `fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>`
  + `<xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" `
  + `applyNumberFormat="1"/><xf numFmtId="3" fontId="0" fillId="0" `
  + `borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" `
  + `fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>`
  + `</cellXfs></styleSheet>`;

/** A sheet name Excel accepts: at most 31 characters, none of `[]:*?/\`,
 * and different from every other. */
function names(titles: string[]): string[] {
  const seen = new Set<string>();
  return titles.map((t, i) => {
    let n = t.replace(/[[\]:*?/\\]/g, " ").trim().slice(0, 28) || `S${i}`;
    while (seen.has(n.toLowerCase())) n = `${n.slice(0, 25)} ${i + 1}`;
    seen.add(n.toLowerCase());
    return n;
  });
}

const widthOf = (rows: Row[], n: number) => Array.from({ length: n },
  (_, i) => Math.max(...rows.map((r) => String(r.cells[i]?.[0] ?? "")
    .length), 0));

export function toXlsx(d: Dataset, lang: Lang): Buffer {
  const rtl = lang === "ar";
  const sum: Row[] = [{ cells: [[say(d.title, lang), 5]] },
    { cells: [[say(d.lead, lang), 0]] },
    { cells: [[rtl ? "حتى" : "As of", 1], [d.asOf, 0]] }, { cells: [] }];
  for (const k of d.kpis) {
    const raw: Cell = k.value;
    const numeric = typeof raw === "number" && k.kind !== "text";
    sum.push({ cells: [[say(k.label, lang), 1], [numeric
      ? sheetValue(lang, k.kind, raw) : show(lang, k.kind, raw),
    numeric ? STYLE[k.kind] : 0]] });
  }
  const sheets = [{ title: rtl ? "الملخص" : "Summary", rows: sum,
    w: [40, 40] }];
  for (const t of d.tables) {
    const rows: Row[] = [{ cells: t.columns.map((c) =>
      [say(c.label, lang), 1] as [string, number]) }];
    for (const r of t.rows) {
      rows.push({ cells: r.map((v, i) => {
        const k = t.columns[i]!.kind;
        const numeric = typeof v === "number"
          && (k === "usd" || k === "pct" || k === "int");
        return [numeric ? sheetValue(lang, k, v) : show(lang, k, v) === "–"
          ? null : show(lang, k, v), numeric ? STYLE[k] : 0];
      }) as Row["cells"] });
    }
    sheets.push({ title: say(t.title, lang), rows,
      w: widthOf(rows, t.columns.length) });
  }
  const ids = names(sheets.map((s) => s.title));
  const N = "http://schemas.openxmlformats.org/";
  const head = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`;
  return zip([
    { name: "[Content_Types].xml", data: `${head}<Types xmlns="${N}package/`
      + `2006/content-types"><Default Extension="rels" ContentType="`
      + `application/vnd.openxmlformats-package.relationships+xml"/>`
      + `<Default Extension="xml" ContentType="application/xml"/>`
      + `<Override PartName="/xl/workbook.xml" ContentType="application/`
      + `vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>`
      + `<Override PartName="/xl/styles.xml" ContentType="application/`
      + `vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>`
      + sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet`
        + `${i + 1}.xml" ContentType="application/vnd.openxmlformats-`
        + `officedocument.spreadsheetml.worksheet+xml"/>`).join("")
      + "</Types>" },
    { name: "_rels/.rels", data: `${head}<Relationships xmlns="${N}package/`
      + `2006/relationships"><Relationship Id="rId1" Type="${N}officeDocument/`
      + `2006/relationships/officeDocument" Target="xl/workbook.xml"/>`
      + "</Relationships>" },
    { name: "xl/workbook.xml", data: `${head}<workbook xmlns="${N}`
      + `spreadsheetml/2006/main" xmlns:r="${N}officeDocument/2006/`
      + `relationships"><sheets>${ids.map((n, i) => `<sheet name="${esc(n)}" `
        + `sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets>`
      + "</workbook>" },
    { name: "xl/_rels/workbook.xml.rels", data: `${head}<Relationships `
      + `xmlns="${N}package/2006/relationships">${sheets.map((_, i) =>
        `<Relationship Id="rId${i + 1}" Type="${N}officeDocument/2006/`
        + `relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`)
        .join("")}<Relationship Id="rId${sheets.length + 1}" Type="${N}`
      + `officeDocument/2006/relationships/styles" Target="styles.xml"/>`
      + "</Relationships>" },
    { name: "xl/styles.xml", data: STYLES },
    ...sheets.map((s, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`,
      data: sheet(s.rows, s.w, rtl) })),
  ]);
}
