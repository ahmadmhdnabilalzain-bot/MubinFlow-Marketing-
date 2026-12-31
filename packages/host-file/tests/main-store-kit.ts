// One record of each stored collection as the version on main accepted
// it, with made-up data, taken from the writes of main's own tests: a
// row is the collection, the record and whether it is still read.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

export type MainRow = {
  client: string; collection: string; record: any; read: boolean;
};

export function mainRows(): MainRow[] {
  const gz = readFileSync(join(__dirname, "main-store.jsonl.gz"));
  return gunzipSync(gz).toString("utf8").split("\n").filter(Boolean)
    .map((l) => {
      const [collection, record, read] = JSON.parse(l);
      return { collection, record, read,
        client: record.client ?? "demo-bakery" };
    });
}

/** Rows to file together: one for each client and collection, so that a
 * list answers that row alone; a row that names a job is filed alone. */
export function mainBatches(rows = mainRows()): MainRow[][] {
  const seen = new Map<string, number>();
  const together: MainRow[][] = [];
  const alone: MainRow[][] = [];
  for (const r of rows) {
    if (jobOf(r) !== undefined) { alone.push([r]); continue; }
    const at = `${r.client}/${r.collection}`;
    const n = seen.get(at) ?? 0;
    seen.set(at, n + 1);
    (together[n] ??= []).push(r);
  }
  return [...together, ...alone];
}

/** The job a record of another collection names, or undefined. */
export const jobOf = (r: MainRow): string | undefined =>
  r.collection === "job" ? undefined : r.record.jobNumber;
