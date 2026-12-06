// The fields a paper states, kept only where the page's own words
// hold them: a value the page does not contain is dropped, so a field
// the model did not find stays absent. They are what the client's
// paper says, never checked; the intake record says so.
import type { Field } from "./types";

const MARKS = /[ً-ٰٟـ]/g;

/** Text made comparable: width forms, Arabic marks, case, spaces. */
export const plain = (s: string): string => s.normalize("NFKC")
  .replace(MARKS, "").toLowerCase().replace(/\s+/g, " ").trim();

/** Fields found in the pages' own text. `dropped` counts the rest. */
export function keepFields(
  found: readonly Field[], texts: ReadonlyMap<number, string>,
): { fields: Field[]; dropped: number } {
  const seen = new Set<string>(); const fields: Field[] = [];
  for (const f of found) {
    const page = texts.get(f.page);
    const key = `${f.field}|${plain(f.value)}|${f.page}`;
    if (page === undefined || seen.has(key)) continue;
    if (!plain(page).includes(plain(f.value))) continue;
    seen.add(key); fields.push(f);
  }
  return { fields, dropped: found.length - fields.length };
}
