// A step that can make a paid call needs its job folder to hold the
// cap (LEDGER 4la): before the runner starts the task, the cap of the
// job's order record is written to `order-file/cap.json`, where the
// usage gateway reads it. A job with no cap refuses its paid calls at
// the gateway; nothing here invents one.
import { existsSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import {
  marketingHeldAlarm, marketingHeldOver, marketingJobFolder,
  marketingOk, marketingRefuse, marketingShown,
  type MarketingFolderFile, type MarketingRunner,
  type MarketingStore, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import { forOrder } from "./order-words";
import { withOrderFile } from "../../../tools/lib/sector-bar-door.mjs";

/** `work` with the client's website order file named where one stands:
 * the sector guides of a website call are read from it (5af). A `job`
 * that is not the file's own never reads it. */
export function inOrderFile<T>(client: string, work: () => T,
  job?: string): T {
  const file = orderFileOf(client);
  const own = file && job ? (JSON.parse(readFileSync(file, "utf8")) as
    { jobNumber?: string }).jobNumber : undefined;
  return file && (!own || own === job) ? withOrderFile(file, work) : work();
}

/** The client's website order file, where one stands. */
export function orderFileOf(client: string): string | undefined {
  const dir = process.env["MARKETING_ORDERS_DIR"];
  const file = dir ? resolve(dir, client, "order.json") : "";
  return file && existsSync(file) ? file : undefined;
}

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

// our own door or gateway turning a call away, not the model failing
export const DOOR_REFUSED =
  /\b(usage|sector bar|generation loop|talk|rule)\b[^:]{0,20}refused/;

/** The order a job belongs to, so that an answer on its row wakes it. */
async function orderOf(store: MarketingStore, client: string,
  job: string | undefined) {
  const got = job ? await store.get(client, "job", job) : null;
  return got?.ok ? got.record.order : undefined;
}

/** A run our own door refused is one team row for the job's agent,
 * closed by the next run that gets through. */
async function seatRow(store: MarketingStore, client: string,
  task: { jobNumber?: string | undefined; agent: string },
  run: { state: string; errorData?: unknown; endedAt?: unknown }) {
  const subject = `seat ${task.jobNumber ?? "no job"} ${task.agent}`;
  const at = String(run.endedAt ?? new Date().toISOString());
  const why = String(run.errorData ?? "");
  if (run.state === "done") {
    await marketingHeldOver(store, client, subject, "a run got through",
      at);
  } else if (DOOR_REFUSED.test(why)) {
    await marketingHeldAlarm(store, client, subject, "your work",
      marketingShown(`We refused our own call, so ${task.agent} has not run. `
        + why, 400), at, "run",
      "operations-manager", undefined, undefined, undefined,
      await orderOf(store, client, task.jobNumber));
  }
}

/** The same row for a queued run whose seat gave no answer or refused
 * our key; null closes it. */
export const unheardRow = (store: MarketingStore, at: () => string) =>
  async (u: { client: string; payload: unknown }, why: string | null) => {
    const { task } = u.payload as
      { task: { jobNumber?: string; agent: string } };
    const subject = `seat ${task.jobNumber ?? "no job"} ${task.agent}`;
    if (why === null) {
      await marketingHeldOver(store, u.client, subject, "a run got through",
        at());
      return;
    }
    if (!await marketingHeldAlarm(store, u.client, subject, "your work",
      marketingShown(`${task.agent} has had no answer from its seat; it `
        + `is asked again by the clock. ${why}`, 400), at(), "run",
      "operations-manager", undefined, undefined, undefined,
      task.jobNumber ?? undefined)) {
      throw new Error(`no row could be raised: ${subject}`);
    }
  };

/** The runner, after the cap of the task's job is in its folder and
 * under the client's order file. */
export function withJobCap(runner: MarketingRunner,
  store: MarketingStore, jobsRoot: string): MarketingRunner {
  const run: MarketingRunner["run"] = async (client, ask) => {
    const job = ask.task.jobNumber;
    const call = () => runner.run(client, ask);
    const host = { ports: { store } as never,
      time: { iso: () => new Date().toISOString() } as never };
    // an internal job of ours serves no client's order
    const out = await inOrderFile(client, () => !job
      || job.startsWith("INT-") ? call()
      : forOrder(host, client, job, "job", call), job);
    if (out.ok) await seatRow(store, client, ask.task, out.run);
    return out;
  };
  return { run: async (client, ask) => {
    const job = ask.task.jobNumber;
    // an internal job (INT-<name>) has no client folder to read
    if (job === undefined || job.startsWith("INT-")) {
      return run(client, ask);
    }
    const tree = await marketingJobFolder(store, client, job);
    if (!tree.ok) {
      return marketingRefuse("unavailable", `job folder: ${tree.message}`);
    }
    await writeCap(tree.files, jobsRoot);
    return run(client, ask);
  } };
}
