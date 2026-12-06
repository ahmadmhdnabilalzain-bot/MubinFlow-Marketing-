// The fields a paper states, kept only where the page's own words
// hold them: a value the page does not contain is dropped, so a field
// the model did not find stays absent. They are what the client's
// paper says, never checked, and the text says so.
import type { Field, FieldName } from "./types";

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

const LABEL: Record<FieldName, string> = {
  name_en: "name in English", name_ar: "name in Arabic",
  number: "number", authority: "issuing authority",
  legal_form: "legal form", activity: "activity",
  issue_date: "date of issue", expiry_date: "date of expiry",
  service: "service stated", place: "place stated",
  contact: "contact stated",
};

/** The block that heads a paper's text: the fields as the paper
 * states them, each with its page, marked as the client's own words. */
export function fieldsBlock(fields: readonly Field[]): string {
  if (fields.length === 0) return "";
  return ["Fields as this paper states them (given by the client, not "
    + "checked):", ...fields.map((f) =>
    `- ${LABEL[f.field]}: ${f.value} (page ${f.page})`)].join("\n");
}
