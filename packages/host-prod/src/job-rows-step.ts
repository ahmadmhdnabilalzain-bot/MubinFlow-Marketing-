// A talk held in a job folder that holds no order has no order's run to
// tell anyone: the runner reads those folders' rows and raises the Account
// Manager's alarm, once a row. A list it cannot read is an alarm of its
// own, closed once the list reads again (LEDGER 5ef).
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { marketingHeldAlarm, marketingShown }
  from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import type { RunnerStep } from "./runner-steps";

type Row = { kind?: string; order?: string | null; matter?: string;
  why?: string; at?: string };
type Env = Record<string, string | undefined>;

const REPO = path.resolve(import.meta.dirname, "../../..");

/** The same folder of all jobs as the tools tell on. */
export const jobsRoot = (env: Env) => env["MF_JOBS_ROOT"]
  || path.join(REPO, "jobs");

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

function rowsIn(file: string): Row[] {
  const rows = JSON.parse(fs.readFileSync(file, "utf8")) as unknown;
  if (!Array.isArray(rows)) throw new Error("not a held list");
  return rows as Row[];
}

const printOf = (file: string) => createHash("sha256").update(file)
  .digest("hex").slice(0, 12);
const prefixOf = (file: string) => `unread ${printOf(file)} `;
/** How the alarm of a row of the list `file` begins. */
const rowsPrefix = (file: string) => `list ${printOf(file)} `;

/** The open alarms of a list that could not be read. */
async function unreadOf(h: ProdHost, client: string, file: string) {
  const got = await h.ports.store.list(client, "alarm", (a) =>
    a.kind === "talk-held" && a.subject.startsWith(prefixOf(file))
    && !a.closedAt);
  if (!got.ok) throw new Error(got.message);
  return got.records;
}

async function raise(h: ProdHost, client: string, subject: string,
  what: string, figures: string, at: string) {
  if (!await marketingHeldAlarm(h.ports.store, client, subject, what,
    marketingShown(figures, 400), at, "run")) {
    throw new Error(`no alarm could be raised: ${figures}`);
  }
}

/** Raises each row's alarm; their subjects go into `live`. A list that
 * cannot be read keeps what it told: its prefix goes into `live`. */
async function tell(h: ProdHost, root: string, file: string,
  live: Set<string>) {
  const client = clientOf(file), open = await unreadOf(h, client, file);
  let rows: Row[];
  try { rows = rowsIn(path.join(root, file)); } catch (e) {
    live.add(rowsPrefix(file)).add(prefixOf(file));
    if (open.length) return;
    const at = h.time.iso();
    await raise(h, client, `${prefixOf(file)}${at}`, "a held list",
      `the held list ${file} cannot be read; this ends when it reads, or `
      + `when answered: ${(e as Error).message}`, at);
    return;
  }
  for (const { record, version } of open) {
    const w = await h.ports.store.replace(client, "alarm",
      { ...record, closedAt: h.time.iso() }, version);
    if (!w.ok) throw new Error(w.message);
  }
  for (const r of rows) {
    if (r.kind !== "held" || !r.at) continue;
    const job = r.order ?? "job unknown";
    const subject = `${rowsPrefix(file)}${job} ${r.matter} ${r.at}`;
    live.add(subject);
    await raise(h, client, subject, `job ${job}`, `job ${job}: ${r.why}`,
      r.at);
  }
}

/** A row that is gone, or its whole list, closes its alarm: nothing waits,
 * so nothing more goes up (as an order's row does). */
async function closeGone(h: ProdHost, live: Set<string>) {
  const all = await h.ports.store.operatorViewClientIds();
  if (!all.ok) throw new Error("the clients could not be listed");
  const kept = [...live].filter((x) => x.endsWith(" "));
  for (const client of all.clients) {
    const got = await h.ports.store.list(client, "alarm", (a) =>
      a.kind === "talk-held" && !a.closedAt && /^(list|unread) /
        .test(a.subject) && !live.has(a.subject)
      && !kept.some((p) => a.subject.startsWith(p)));
    if (!got.ok) throw new Error(got.message);
    for (const { record, version } of got.records) {
      const w = await h.ports.store.replace(client, "alarm",
        { ...record, closedAt: h.time.iso() }, version);
      if (!w.ok) throw new Error(w.message);
    }
  }
}

export function jobRowsStep(h: ProdHost, env: Env = process.env): RunnerStep {
  return { id: "job-rows", everyMs: 10 * 60_000, run: async () => {
    const root = jobsRoot(env);
    const failed: string[] = [];
    const live = new Set<string>();
    // a row whose talk ended goes first (the tools' own lock and rule)
    const { dropEnded } = await import(path.join(REPO,
      "tools/lib/team-rows.mjs")) as { dropEnded: (root: string) => void };
    try { dropEnded(root); } catch (e) {
      failed.push(`ended rows: ${String((e as Error)?.message ?? e)}`);
    }
    // one list that fails silences no other
    for (const file of lists(root)) {
      await tell(h, root, file, live).catch((e) => {
        live.add(rowsPrefix(file)).add(prefixOf(file));
        failed.push(`${file}: ${String((e as Error)?.message ?? e)}`);
      });
    }
    // a jobs folder that is not there says nothing of its rows
    if (fs.existsSync(root)) await closeGone(h, live);
    if (failed.length) throw new Error(failed.join(" | "));
  } };
}
