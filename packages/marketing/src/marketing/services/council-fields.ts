// Field-level repair (LEDGER 4xx): a draft whose shape fails on some
// strings is not asked again whole. Each faulty field goes back alone,
// with its rule, its limit and a safe length, and the answer is patched
// in place. The council allows three repairs of a field.

export const FIELD_TRIES = 3;
export const FIELD_ROUNDS = 10;

export type FieldIssue = { path: string; limit: number };

/** The too-long strings a shape problem names; [] when it names any
 * other fault (the whole answer is then asked again as before). */
export function fieldIssues(problem: string): FieldIssue[] {
  const body = problem.replace(/^.*?not the asked shape:\s*/, "");
  const parts = body.split(/;\s+/).filter(Boolean);
  const re = /^(\S+) Too big: expected string to have <=(\d+) characters/;
  const got = parts.map((p) => re.exec(p))
    .filter((m): m is RegExpExecArray => m !== null);
  if (got.length === 0 || got.length !== parts.length) return [];
  return got.map((m) => ({ path: m[1] as string,
    limit: Number(m[2]) }));
}

/** The JSON object in an answer, or null. */
export function jsonOf(text: string): Record<string, unknown> | null {
  const m = /\{[\s\S]*\}/.exec(text);
  try { return m ? JSON.parse(m[0]) : null; } catch { return null; }
}

const walk = (doc: unknown, path: string[]) => path.reduce<unknown>(
  (v, k) => (v as Record<string, unknown> | undefined)?.[k], doc);

/** The value at a dotted path, or undefined. */
export const valueAt = (doc: unknown, path: string) =>
  walk(doc, path.split("."));

/** Sets a string at a dotted path; false when the path is not there. */
export function setAt(doc: unknown, path: string, v: string): boolean {
  const keys = path.split(".");
  const last = keys.pop() as string;
  const at = walk(doc, keys) as Record<string, unknown> | undefined;
  if (!at || typeof at[last] !== "string") return false;
  at[last] = v;
  return true;
}

/** Patches the answer with the repaired strings of the asked fields
 * only (LEDGER 4xx): a path the council did not ask about is dropped,
 * so a repair can never edit another field of the draft. Returns the
 * paths that were set. */
export function applyFieldAnswers(doc: unknown,
  got: Record<string, unknown>, issues: FieldIssue[]): string[] {
  const asked = new Set(issues.map((i) => i.path));
  return Object.entries(got).filter(([path, v]) => asked.has(path)
    && typeof v === "string" && setAt(doc, path, v)).map(([path]) => path);
}

/** The question about the faulty fields only. */
export function fieldPrompt(doc: unknown, issues: FieldIssue[]): string {
  const rows = issues.map((i) => {
    const now = String(valueAt(doc, i.path) ?? "");
    return `- ${i.path}: now ${now.length} characters, limit ${i.limit}; `
      + `write at most ${Math.floor(i.limit * 0.7)}. Now: "${now}"`;
  });
  return "FIELD REPAIR (the council's own note, an instruction). These "
    + "fields of your answer are too long. Rewrite each in your own words, "
    + "keeping its idea, and answer with one JSON object that maps each "
    + `path to its new string, nothing else:\n${rows.join("\n")}`;
}
