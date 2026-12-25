// A document cites in builtFrom only what is on file for its client and
// its order (the job), whoever writes it. It has no store in it: both
// Stores read the client's documents, then ask this.

type Ref = { artifact: string; version: number };
type Doc = { jobNumber?: string; envelope?: { artifact?: string;
  version?: number; builtFrom?: readonly Ref[] } };

const same = (a: Ref, b: Ref) =>
  a.artifact === b.artifact && a.version === b.version;

/** The references this write adds: all of a new document's, and those
 * a later version of the record did not hold before. */
export function marketingBuiltFromNew(collection: string, record: unknown,
  before?: unknown): Ref[] {
  if (collection !== "document") return [];
  const had = (before as Doc | undefined)?.envelope?.builtFrom ?? [];
  return ((record as Doc).envelope?.builtFrom ?? [])
    .filter((r) => !had.some((h) => same(h, r)));
}

/** Why the write is refused, or null. A document that names no job is
 * the client's own and stands for every order. */
export function marketingBuiltFromRule(refs: readonly Ref[],
  record: unknown, held: readonly unknown[]): string | null {
  const job = (record as Doc).jobNumber;
  const missing = refs.filter((r) => !(held as Doc[]).some((d) =>
    d.envelope?.artifact === r.artifact && d.envelope.version === r.version
    && (job === undefined || d.jobNumber === undefined
      || d.jobNumber === job)));
  if (missing.length > 0) {
    (globalThis as any).process.getBuiltinModule("node:fs").appendFileSync(
      "/tmp/claude-0/s/345957383230/scratchpad/unheld.log",
      JSON.stringify({ doc: (record as Doc).envelope?.artifact, job,
        missing, t: new Error().stack?.split("\n").filter((l) =>
          /tests?\/|road\/src|pilot/.test(l)).slice(0, 1) }) + "\n");
  }
  return missing.length === 0 ? null : `the document builds on ${missing
    .map((r) => `${r.artifact} v${r.version}`).join(", ")}, which is not `
    + "on file for this client and order";
}
