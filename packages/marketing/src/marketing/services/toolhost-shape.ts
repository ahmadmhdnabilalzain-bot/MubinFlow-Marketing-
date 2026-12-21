// How a tool input that is not in its shape is told: by path and what
// each field expects. Only paths and the schema's own words, never the
// input's values.
import { marketingLooksLikeCardNumber } from "@payroll/contract";
import type { z } from "zod";

const MAX_ISSUES = 8;
/** A document's shape faults are all told at once (am-40): its maker
 * repairs them in one revision, never eight at a time. */
export const MARKETING_DOC_ISSUES = 60;
const MAX_ISSUE_CHARS = 160;

/** What one issue says. A list of unknown keys is only counted, never
 * named, so a key cannot carry a value back. Any text that could be a
 * card number is withheld. */
export function marketingIssueText(i: z.core.$ZodIssue): string {
  const path = i.path.map(String).join(".") || "(input)";
  const said = i.code === "unrecognized_keys"
    ? `unknown keys: ${i.keys.length}` : i.message;
  const line = `${path}: ${said}`.replace(/[^\x20-\x7e]/g, "?");
  return (marketingLooksLikeCardNumber(line) ? "(an issue withheld)"
    : line).slice(0, MAX_ISSUE_CHARS);
}

/** What failed: the first `max` issues (eight unless said), each cut,
 * and how many more there are. */
export function marketingShapeOf(error: z.ZodError, max = MAX_ISSUES):
  string {
  const all = error.issues;
  const lines = all.slice(0, max).map(marketingIssueText);
  const more = all.length > max ? `; and ${all.length - max} more` : "";
  return `${lines.join("; ")}${more}`;
}
