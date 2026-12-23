// Text rules for the print forms. pdfme shapes Arabic (letters come
// out joined) and sets a line right to left, but it reverses the
// whole line, so a run of digits or Latin letters inside Arabic would
// read backwards. `visual` reverses each such run first, so the
// reversal puts it back the right way round.
export const ARABIC = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;
export const hasArabic = (s: string): boolean => ARABIC.test(s);

const LTR_RUN = new RegExp(
  "\\+?[A-Za-z0-9]+(?:[ .,:/@+%-]+[A-Za-z0-9]+)*%?" + "|" +
  "[٠-٩]+(?:[٬٫.,/-][٠-٩]+)*", "g");

const flip = (s: string): string => [...s].reverse().join("");

/** The string pdfme should be given for a right-to-left line. */
export function visual(s: string): string {
  return hasArabic(s) ? s.replace(LTR_RUN, flip) : s;
}

/** Money for a field: two decimals, thousands marked, Western digits. */
export function money(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2,
    maximumFractionDigits: 2 });
}

const cents = (r: { qty: number; unit: number }): number =>
  Math.round(Number((r.qty * r.unit * 100).toFixed(6)));

/** One line's amount, rounded to the fil the way the totals are. */
export const lineAmount = (r: { qty: number; unit: number }): number =>
  cents(r) / 100;

/** Rows and totals in one place so the page and the tests agree. */
export function totals(rows: { qty: number; unit: number }[],
  ratePercent = 0): { sub: number; tax: number; total: number } {
  const sum = rows.reduce((a, r) => a + cents(r), 0);
  const tax = Math.round((sum * ratePercent) / 100);
  return { sub: sum / 100, tax: tax / 100, total: (sum + tax) / 100 };
}

/** A pale tint of a colour, for the lines between rows. */
export function tint(hex: string, share = 0.14): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(255 - (255 - c) * share)
    .toString(16).padStart(2, "0");
  return "#" + mix(n >> 16) + mix((n >> 8) & 255) + mix(n & 255);
}
