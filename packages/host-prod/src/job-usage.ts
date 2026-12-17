// A step that can make a paid call needs its job folder to hold the
// cap (LEDGER 4la): before the runner starts the task, the cap of the
// job's order record is written to `order-file/cap.json`, where the
// usage gateway reads it. A job with no cap refuses its paid calls at
// the gateway; nothing here invents one.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
  marketingJobFolder, marketingRefuse, type MarketingRunner,
  type MarketingStoreOps,
} from "@payroll/marketing/marketing";

/** The runner, after the cap of the task's job is in its folder. */
export function withJobCap(runner: MarketingRunner,
  store: MarketingStoreOps, jobsRoot: string): MarketingRunner {
  return { run: async (client, ask) => {
    const job = ask.task.jobNumber;
    // an internal job (INT-<name>) has no client folder to read
    if (job === undefined || job.startsWith("INT-")) {
      return runner.run(client, ask);
    }
    const tree = await marketingJobFolder(store, client, job);
    if (!tree.ok) {
      return marketingRefuse("unavailable", `job folder: ${tree.message}`);
    }
    for (const f of tree.files) {
      if (!f.path.endsWith("/order-file/cap.json")
        || f.content === undefined) continue;
      const at = join(jobsRoot, f.path);
      await mkdir(dirname(at), { recursive: true });
      await writeFile(at, f.content);
    }
    return runner.run(client, ask);
  } };
}
