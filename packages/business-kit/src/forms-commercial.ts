// Quotation and invoice: one layout, two titles. The table is made of
// plain fields in fixed columns, so Arabic and Latin cells never
// share a line and nothing depends on a table engine's text handling.
import type { Doc } from "./forms-doc";
import { H, M } from "./forms-doc";
import { COL, footer, header } from "./forms-head";
import { lab, labH } from "./forms-lab";
import { money, tint, totals } from "./forms-text";
import type { FormData, FormLang } from "./forms-types";
import type { Identity } from "@payroll/marketing-brand-kit";
import type { View } from "./gate";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/business-kit-forms-commercial.json";
const arIn = marketingArabicIn("business-kit-forms-commercial", arGroup);

type Commercial = Extract<FormData, { kind: "quotation" | "invoice" }>;
const PITCH = 9, HEAD = 11;
// [start offset, width] of each column, from the margin.
const COLS = { desc: [2, 84], qty: [90, 16], unit: [108, 30],
  amt: [140, 32] } as const;

function meta(d: Doc, f: Commercial, lang: FormLang, y: number): void {
  const x = COL + M - 72, rows: [Parameters<typeof lab>[2], string][] = [
    ["number", f.number], ["date", f.date]];
  const until = f.kind === "quotation" ? f.validUntil : f.dueDate;
  if (until) rows.push([f.kind === "quotation" ? "validUntil" : "dueDate",
    until]);
  rows.forEach(([id, v], i) => {
    const ry = y + i * (labH(lang) + 1.5);
    lab(d, lang, id, x, ry, 30, { size: 8, colour: d.t.primary });
    d.text(v, x + 32, ry, 40, 5);
  });
}

function party(d: Doc, f: Commercial, lang: FormLang, y: number): void {
  lab(d, lang, "billTo", M, y, 80, { size: 8, colour: d.t.primary });
  const y0 = y + labH(lang) + 1;
  d.text(f.to.name, M, y0, 80, 5, { head: true, size: 10 });
  f.to.lines.forEach((s, i) => d.text(s, M, y0 + 5.5 + i * 4.4, 80, 4.4,
    { size: 8.5 }));
}

function tableHead(d: Doc, lang: FormLang, y: number): void {
  d.rect(M, y, COL, HEAD, d.t.primary);
  const o = { size: 7.5, colour: d.onFill(d.t.primary) };
  const hy = y + (HEAD - labH(lang)) / 2;
  const c = (k: keyof typeof COLS) => [M + COLS[k][0], COLS[k][1]] as const;
  lab(d, lang, "description", c("desc")[0], hy, c("desc")[1], o);
  for (const [k, id] of [["qty", "qty"], ["unit", "unitPrice"],
    ["amt", "amount"]] as const) {
    lab(d, lang, id, c(k)[0], hy, c(k)[1], { ...o, align: "end" });
  }
}

function tableRows(d: Doc, f: Commercial, y: number): number {
  f.rows.forEach((r, i) => {
    const ry = y + i * PITCH;
    if (i % 2 === 0) d.rect(M, ry, COL, PITCH, tint(d.t.primary, 0.07));
    d.text(r.description, M + COLS.desc[0], ry + 1, COLS.desc[1], PITCH - 1,
      { size: 8.5, lh: 1.15 });
    const nums: [keyof typeof COLS, string][] = [["qty", String(r.qty)],
      ["unit", money(r.unit)], ["amt", money(r.qty * r.unit)]];
    for (const [k, s] of nums) {
      d.text(s, M + COLS[k][0], ry + 1, COLS[k][1], 5,
        { size: 8.5, align: "end" });
    }
    d.rule(M, ry + PITCH, COL, tint(d.t.ink));
  });
  return y + f.rows.length * PITCH;
}

function totalsBlock(d: Doc, f: Commercial, lang: FormLang,
  y: number): number {
  const t = totals(f.rows, f.taxRate ?? 0), cur = f.currency;
  const x = M + 90, lw = 48, vx = M + COLS.amt[0], vw = COLS.amt[1];
  const line = (id: Parameters<typeof lab>[2], v: number, yy: number,
    bold = false, custom?: string) => {
    const o = { size: bold ? 10 : 8.5, head: bold };
    if (custom) d.text(custom, x, yy, lw, 5, o);
    else lab(d, lang, id, x, yy, lw, o, "split");
    d.text(bold ? `${cur} ${money(v)}` : money(v), vx, yy, vw, 5,
      { ...o, align: "end" });
  };
  line("subtotal", t.sub, y);
  let yy = y + 6;
  if (f.taxRate !== undefined) {
    line("tax", t.tax, yy, false,
      f.taxLabel ? `${f.taxLabel} ${f.taxRate}%` : undefined);
    yy += 6;
  }
  const box = d.t.primary, fg = d.onFill(box);
  d.rect(x - 3, yy + 0.5, COL + M - x + 3, 11, box);
  const big = { size: 10, head: true, colour: fg };
  if (lang === "both") {
    d.text("Total", x, yy + 3.2, lw / 2, 5, big);
    d.text(arIn("k001", "Total"), x, yy + 3.2, lw, 5, { ...big, align: "end" });
  } else lab(d, lang, "total", x, yy + 3.2, lw, big);
  d.text(`${cur} ${money(t.total)}`, vx - 12, yy + 3.2, vw + 12, 5,
    { ...big, align: "end" });
  return yy + 14;
}

export function commercialPage(d: Doc, id: Identity, f: Commercial,
  views: View[], lang: FormLang): void {
  const y0 = header(d, id, views, lang);
  d.rect(M, y0 + 10.5, 14, 1, d.t.accent);
  if (lang === "both") {
    d.text(f.kind === "quotation" ? "Quotation" : "Invoice", M, y0, 80, 9,
      { head: true, size: 20, colour: d.t.primary });
    d.text(f.kind === "quotation" ?
      arIn("k002", "Quotation") : arIn("k003", "Invoice"), COL + M - 80, y0,
      80, 9, { head: true, size: 20, colour: d.t.primary, align: "end" });
  } else {
    lab(d, lang, f.kind, M, y0, 100,
      { head: true, size: 20, colour: d.t.primary });
  }
  const y1 = y0 + 16;
  party(d, f, lang, y1);
  meta(d, f, lang, y1);
  const y2 = y1 + 32;
  tableHead(d, lang, y2);
  const yEnd = tableRows(d, f, y2 + HEAD + 1);
  const yN = totalsBlock(d, f, lang, yEnd + 4);
  if (f.notes) {
    lab(d, lang, "notes", M, yN + 2, 60, { size: 8, colour: d.t.primary });
    d.text(f.notes, M, yN + 2 + labH(lang) + 1, COL, Math.max(8,
      H - M - 10 - yN - 12), { size: 8.5 });
  }
  footer(d, views);
}
