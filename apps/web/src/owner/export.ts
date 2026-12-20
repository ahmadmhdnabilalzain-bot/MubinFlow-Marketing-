// A dataset in a format: the one place that turns a subject, a range
// and filters into the bytes of a PDF, a spreadsheet or a CSV.
import { toCsv } from "./csv";
import { toPdf } from "./pdf";
import { toXlsx } from "./xlsx";
import type { Dataset, Format, Lang } from "./model";

export type Made = { body: Buffer; type: string; ext: string };
const TYPES = {
  pdf: ["application/pdf", "pdf"],
  xlsx: ["application/vnd.openxmlformats-officedocument."
    + "spreadsheetml.sheet", "xlsx"],
  csv: ["text/csv; charset=utf-8", "csv"],
} as const;

export function makeReport(d: Dataset, format: Exclude<Format, "screen">,
  lang: Lang): Made {
  const [type, ext] = TYPES[format];
  const body = format === "pdf" ? toPdf(d, lang)
    : format === "xlsx" ? toXlsx(d, lang)
      : Buffer.from(toCsv(d, lang), "utf8");
  return { body, type, ext };
}

/** A file name: the subject, the day, the language; ASCII only. */
export const fileName = (d: Dataset, lang: Lang, ext: string): string =>
  `mubinflow-${d.subject}-${d.asOf.slice(0, 10)}-${lang}.${ext}`;
