// Writes one unit's record file from the checks' verdicts.
import { writeFileSync } from "node:fs";
import type { Unit } from "./check";
import type { verdictsFor } from "./check";

type Got = Awaited<ReturnType<typeof verdictsFor>>;

export async function writeRecords(u: Unit & { recordFile: string },
  run: () => Promise<Got>): Promise<void> {
  const { records, reasons } = await run();
  writeFileSync(u.recordFile, `${JSON.stringify({ kind: u.kind,
    records }, null, 1)}\n`);
  console.log(`${records.length} records written; ${reasons.length} reasons`);
  for (const r of reasons) console.log(" -", r);
}
