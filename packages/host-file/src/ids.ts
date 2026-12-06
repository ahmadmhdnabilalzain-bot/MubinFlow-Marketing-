// Ids that go on from where the last run stopped. The next number is
// written and synced before an id is given out, so a number is never
// given twice, and a run that ends anywhere carries on from its count.
import {
  closeSync, fsyncSync, openSync, truncateSync, writeSync,
} from "node:fs";
import {
  marketingIds, marketingOk, marketingRefuse, type MarketingAnswer,
} from "@payroll/marketing/marketing";
import { canonTop, sumTop } from "./canon";
import { syncDir } from "./disk";
import { readLines } from "./journal";

/** A source of ids kept on disk. */
export type FileIds = { next: () => string; close(): void };

/** Opens the id counter in a file. */
export async function openFileIds(path: string):
Promise<MarketingAnswer<{ ids: FileIds }, "damaged">> {
  const r = await readLines(path);
  if (!r.ok) return marketingRefuse("damaged", `${path} line `
    + `${r.problem.line}: ${r.problem.reason}`);
  if (r.torn) truncateSync(path, r.whole);
  const last = r.bodies[r.bodies.length - 1];
  let n = typeof last?.next === "number" ? last.next : 1;
  let count = r.bodies.length;
  const fd = openSync(path, "a");
  await syncDir(path);
  return marketingOk({ ids: {
    next: () => {
      const id = marketingIds(n)();
      count += 1; n += 1;
      const rest = { next: n, n: count };
      writeSync(fd, `${canonTop({ ...rest, sum: sumTop(rest) })}\n`);
      fsyncSync(fd);
      return id;
    },
    close: () => closeSync(fd),
  } });
}
