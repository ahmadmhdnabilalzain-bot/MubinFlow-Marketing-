import type { Accepted, Channel, Lang } from "./schema";

/** A spreadsheet runs a cell that starts like this, spaces or not. */
const FORMULA = /^[\s\uFEFF]*[=+\-@]|^[\t\r]/;
const cell = (s: string): string =>
  `"${(FORMULA.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;

/**
 * Feed rows for accepted answers only, as CSV text for one channel and
 * language. Nothing is written to disk here: the caller decides.
 */
export function toCsv(
  accepted: Accepted[],
  channel: Channel,
  lang: Lang,
): string {
  const head = "id,title,description,language";
  const rows = accepted
    .filter((a) => a.channel === channel)
    .map((a) => [a.productId, a.answer[lang].title,
      a.answer[lang].description, lang].map(cell).join(","));
  return [head, ...rows].join("\n") + "\n";
}
