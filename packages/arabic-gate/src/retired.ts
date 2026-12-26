// Rows of lines that no longer exist leave a record (the client's lines
// go; their approval has no use). The record says so: `retired` keeps
// the hash that was judged and a mark for each line taken
// out (a hash of its id: the name of a removed thing is not kept). The
// rounds stay as written; no row of a living line is touched.
import { createHash } from "node:crypto";
import { z } from "zod";
import { marketingArabicTextHash } from "./text-hash";
import type { MarketingArabicLine } from "./types";

export const Retired = z.strictObject({
  judgedTextHash: z.string().regex(/^[0-9a-f]{64}$/),
  // objects: a filed list of bare strings reads back as one string
  rows: z.array(z.strictObject({ mark: z.string().regex(/^[0-9a-f]{16}$/) }))
    .min(1),
});

type Text = string | string[];
type Row = { id: Text; ar: Text; en?: Text };
type Filed = { textHash: Text; lines: Row[];
  retired?: { judgedTextHash: Text; rows: { mark: string }[] } };

const join = (v: Text): string => [v].flat().join("");
const mark = (id: string): string =>
  createHash("sha256").update(id, "utf8").digest("hex").slice(0, 16);
const line = (r: Row): MarketingArabicLine => ({ id: join(r.id),
  ar: join(r.ar), ...(r.en === undefined ? {} : { en: join(r.en) }) });
const pieces = (s: string): string[] => s.match(/.{1,52}/g)!;

/** The filed record without the rows of lines not in `live`; null when
 * it has none. Throws on a record that does not hold its own text, or
 * one with no living row (that record is deleted, not emptied). */
export function marketingArabicRecordRetire<T>(
  filed: T, live: ReadonlySet<string>,
): T | null {
  const r = filed as unknown as Filed;
  const keep = r.lines.filter((l) => live.has(join(l.id)));
  if (keep.length === r.lines.length) return null;
  if (join(r.textHash) !== marketingArabicTextHash(r.lines.map(line))) {
    throw new Error("the record does not hold its own text");
  }
  if (keep.length === 0) throw new Error("no row of the record lives");
  const gone = r.lines.filter((l) => !live.has(join(l.id)));
  const retired = {
    judgedTextHash: r.retired?.judgedTextHash ?? r.textHash,
    rows: [...r.retired?.rows ?? [],
      ...gone.map((l) => ({ mark: mark(join(l.id)) }))],
  };
  return { ...filed, lines: keep, retired,
    textHash: pieces(marketingArabicTextHash(keep.map(line))) };
}

/** What is wrong with a record's account of what it retired. */
export function retiredProblems(r: {
  lines: readonly MarketingArabicLine[];
  retired?: z.infer<typeof Retired> | undefined;
}): string[] {
  const gone = new Set(r.retired?.rows.map((x) => x.mark));
  return r.lines.some((l) => gone.has(mark(l.id)))
    ? ["a retired line is still in the record"] : [];
}
