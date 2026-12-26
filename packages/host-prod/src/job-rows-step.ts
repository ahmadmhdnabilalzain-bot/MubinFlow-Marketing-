// A talk held in a job folder that holds no order has no order's run to
// tell anyone: the runner reads those folders' rows and raises the Account
// Manager's alarm, once a row (LEDGER 5ef).
import fs from "node:fs";
import path from "node:path";
import { marketingHeldAlarm } from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import type { RunnerStep } from "./runner-steps";

type Row = { kind?: string; order?: string; matter?: string; why?: string;
  at?: string };
type Env = Record<string, string | undefined>;

/** Our own work is filed under this client. */
const OWN = "us";

const clientOf = (at: string): string => {
  const parts = at.split(path.sep);
  const i = parts.indexOf("clients");
  return i < 0 ? OWN : parts[i + 1] ?? OWN;
};

/** True where the folder of the list, or the one a `people` folder lies
 * in, holds an order: that order's run tells of it. */
function ordered(file: string): boolean {
  const dir = path.dirname(file);
  const own = path.basename(dir) === "people" ? path.dirname(dir) : dir;
  return fs.existsSync(path.join(own, "order.json"));
}

/** Every held list under `root` that no order's run reads. */
const lists = (root: string): string[] => fs.existsSync(root)
  ? fs.readdirSync(root, { recursive: true }).map(String)
    .filter((f) => path.basename(f) === "held.json")
    .filter((f) => !ordered(path.join(root, f)))
  : [];

async function tell(h: ProdHost, root: string, file: string) {
  const rows = JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
  if (!Array.isArray(rows)) throw new Error(`${file}: not a held list`);
  for (const r of rows as Row[]) {
    if (r.kind !== "held" || !r.order || !r.at) continue;
    const told = await marketingHeldAlarm(h.ports.store, clientOf(file),
      `run ${r.order} ${r.matter} ${r.at}`, `job ${r.order}`,
      `job ${r.order}: ${r.why}`, r.at, "run");
    if (!told) throw new Error(`no alarm could be raised for ${file}`);
  }
}

export function jobRowsStep(h: ProdHost, env: Env = process.env): RunnerStep {
  return { id: "job-rows", everyMs: 10 * 60_000, run: async () => {
    const root = env["MF_JOBS_ROOT"];
    if (!root) return;
    const failed: string[] = [];
    // one list that cannot be read silences no other
    for (const file of lists(root)) {
      await tell(h, root, file).catch((e) => {
        failed.push(`${file}: ${String((e as Error)?.message ?? e)}`);
      });
    }
    if (failed.length) throw new Error(failed.join(" | "));
  } };
}
