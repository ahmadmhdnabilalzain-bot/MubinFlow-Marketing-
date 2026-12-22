// A step that can make a paid call needs its job folder to hold the
// cap (LEDGER 4la): before the runner starts the task, the cap of the
// job's order record is written to `order-file/cap.json`, where the
// usage gateway reads it. A job with no cap refuses its paid calls at
// the gateway; nothing here invents one.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
  marketingJobFolder, marketingOk, marketingRefuse,
  type MarketingFolderFile, type MarketingRunner,
  type MarketingStoreOps,
} from "@payroll/marketing/marketing";

/** The job's folder on disk, from the store's tree: the folders the
 * usage gateway and the flow's `make` look for, and the cap of the
 * order record where it holds one. */
export async function ensureJobFolder(store: MarketingStoreOps,
  jobsRoot: string, client: string, job: string) {
  const tree = await marketingJobFolder(store, client, job);
  if (!tree.ok) {
    return marketingRefuse("unavailable", `job folder: ${tree.message}`);
  }
  for (const f of tree.files) {
    if (f.path.endsWith("/")) {
      await mkdir(join(jobsRoot, f.path), { recursive: true });
    }
  }
  await writeCap(tree.files, jobsRoot);
  return marketingOk({});
}

async function writeCap(files: MarketingFolderFile[], jobsRoot: string) {
  for (const f of files) {
    if (!f.path.endsWith("/order-file/cap.json")
      || f.content === undefined) continue;
    const at = join(jobsRoot, f.path);
    await mkdir(dirname(at), { recursive: true });
    await writeFile(at, f.content);
  }
}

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
    await writeCap(tree.files, jobsRoot);
    return runner.run(client, ask);
  } };
}
