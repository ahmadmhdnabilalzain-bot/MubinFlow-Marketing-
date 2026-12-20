// A dataset as CSV: UTF-8 with a mark at the head so a spreadsheet
// reads Arabic, one block per table, a blank line between blocks.
import { say, sheetValue, show, type Dataset, type Lang } from "./model";

const quote = (v: string | number | null): string => {
  const s = v === null ? "" : String(v);
  // a cell that starts like a formula is read as text (CSV injection)
  const safe = /^[=+\-@\t\r]/.test(s) && Number.isNaN(Number(s))
    ? `'${s}` : s;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};
const line = (cells: (string | number | null)[]) =>
  cells.map(quote).join(",");

export function toCsv(d: Dataset, lang: Lang): string {
  const out: string[] = [line([say(d.title, lang)]),
    line([lang === "ar" ? "حتى" : "As of", d.asOf]), ""];
  if (d.kpis.length > 0) {
    for (const k of d.kpis) {
      out.push(line([say(k.label, lang), show(lang, k.kind, k.value)]));
    }
    out.push("");
  }
  for (const t of d.tables) {
    out.push(line([say(t.title, lang)]));
    out.push(line(t.columns.map((c) => say(c.label, lang))));
    for (const r of t.rows) {
      out.push(line(r.map((v, i) => t.columns[i]!.kind === "usd"
        || t.columns[i]!.kind === "pct" || t.columns[i]!.kind === "int"
        ? sheetValue(lang, t.columns[i]!.kind, v)
        : show(lang, t.columns[i]!.kind, v) === "–" ? "" : show(lang,
          t.columns[i]!.kind, v))));
    }
    out.push("");
  }
  return `\uFEFF${out.join("\r\n")}\r\n`;
}
