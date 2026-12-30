// A talk held in a job folder that holds no order has no order's run to
// tell anyone: the runner reads those folders' rows and raises the Account
// Manager's alarm, once a row. A list it cannot read is an alarm of its
// own, closed once the list reads again (LEDGER 5ef).
import { apart } from "./each-record";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { marketingHeldAlarm, marketingShown }
  from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { ownOrderClient }
  from "@payroll/marketing-worker-service/own-order";
import { floorAnswered, type FloorRun } from "./floor-go-on";
import { clientNamed, ownerOfJob } from "./job-owner";
import type { OrderDeps } from "./runner-orders";
import type { RunnerStep } from "./runner-steps";

type Row = { kind?: string; order?: string | null; matter?: string;
  why?: string; at?: string; covered?: boolean };
type Env = Record<string, string | undefined>;

const REPO = path.resolve(import.meta.dirname, "../../..");

/** The same folder of all jobs as the tools tell on. */
export const jobsRoot = (env: Env) => env["MF_JOBS_ROOT"]
  || path.join(REPO, "jobs");

/** Our own work is filed under this client. */
const OWN = "us";

const clientOf = (at: string): string => {
  const parts = at.split(path.sep);
  // a client's folder, or its social pieces' (`pieces/<client>/<order>`)
  const i = parts.findIndex((x) => x === "clients" || x === "pieces");
  return i < 0 ? OWN : parts[i + 1] ?? OWN;
};

/** The folder a list speaks for: its own, or the one a `people` folder
 * lies in. */
const folderOf = (file: string) => {
  const dir = path.dirname(file);
  return path.basename(dir) === "people" ? path.dirname(dir) : dir;
};

/** True where that folder holds an order: the order's run tells of it. */
const ordered = (file: string) =>
  fs.existsSync(path.join(folderOf(file), "order.json"));

/** The job number a folder is named for: a client's job folder carries
 * its kind after the number (`C-0001-J001-site`). */
const jobOfFolder = (dir: string) =>
  /^(C-\d{4}-J\d{3})-/.exec(path.basename(dir))?.[1] ?? path.basename(dir);

/** Every held list under `root` that no order's run reads: not one
 * beside an order, nor one of a job an order of the host runs (`run`). */
const lists = (root: string, run: ReadonlySet<string>): string[] =>
  fs.existsSync(root)
    ? fs.readdirSync(root, { recursive: true }).map(String)
      .filter((f) => path.basename(f) === "held.json")
      .filter((f) => !ordered(path.join(root, f))
        && !run.has(jobOfFolder(folderOf(path.join(root, f)))))
    : [];

/** The job numbers the host's own order files run. */
async function runJobNumbers(h: ProdHost, order: OrderDeps | undefined):
Promise<Set<string>> {
  const out = new Set<string>();
  const all = await h.ports.store.operatorViewClientIds();
  for (const c of order && all.ok ? all.clients : []) {
    for (const [id, file] of Object.entries(order!.files(c))) {
      // a file that names no job yet runs none
      try { out.add(order!.tools.jobNumberOf(file, id)); } catch { continue; }
    }
  }
  return out;
}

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

/** How often the row was answered and released, held again since. */
async function answered(h: ProdHost, client: string, subject: string) {
  const got = await h.ports.store.get(client, "alarm",
    `talk-held/${subject}`);
  if (!got.ok) return 0;
  // an answer not yet released is still the row's own: it counts once it
  // was carried out and the row closed
  const { history, ...now } = got.record;
  return (history ?? []).filter((x) => x.answer).length
    + (now.answer && now.closedAt ? 1 : 0);
}

/** The open alarms of a list that could not be read. */
async function unreadOf(h: ProdHost, client: string, file: string) {
  const got = await h.ports.store.list(client, "alarm", (a) =>
    a.kind === "talk-held" && a.subject.startsWith(prefixOf(file))
    && !a.closedAt);
  if (!got.ok) throw new Error(got.message);
  return got.records;
}

/** The server does not run our own order, which the tools open: an answer
 * alone moves nothing, so its row says how it is run again. */
const AGAIN = " Our own order: after answering, run it again with "
  + "node --import tsx tools/social-order-run.mjs next --spend";

/** A row's words, within the alarm's own room. */
const saying = (words: string, own: boolean) => own
  ? marketingShown(words, 400 - AGAIN.length) + AGAIN : words;

async function raise(h: ProdHost, client: string, subject: string,
  what: string, figures: string, at: string, order?: string) {
  if (!await marketingHeldAlarm(h.ports.store, client, subject, what,
    figures, at, "run", undefined, undefined, undefined, undefined,
    order)) {
    throw new Error(`no alarm could be raised: ${figures}`);
  }
}

type Release = (dir: string, job: string, said: { matter: string;
  words: string; by: string; answer: string }) => Promise<unknown>;

/** A person's answer on a row's alarm releases the row, once: the alarm
 * is closed with it, so no later pass releases (or buys) again. A "do
 * not" releases nothing. */
async function carry(h: ProdHost, client: string, subject: string,
  dir: string, job: string, matter: string, floorRun?: FloorRun) {
  const got = await h.ports.store.get(client, "alarm",
    `talk-held/${subject}`);
  if (!got.ok) return;
  const { answer, closedAt } = got.record;
  const no = ["stop", "do-not-send"].includes(answer?.reply?.do ?? "");
  if (!answer || closedAt || no) return;
  // no order runs a floor talk of such a folder again: the go-on does
  if (matter.startsWith("floor-guide/")) {
    return floorAnswered(h, { client, subject, dir, job, matter },
      floorRun);
  }
  const { releasePiece } = await import(path.join(REPO,
    "tools/lib/social-held.mjs")) as { releasePiece: Release };
  // the answer's own time: it lets one paid send go, never a second
  await releasePiece(dir, job, { matter, words: answer.words,
    by: answer.by, answer: answer.at });
  const w = await h.ports.store.replace(client, "alarm",
    { ...got.record, closedAt: h.time.iso() }, got.version);
  if (!w.ok) throw new Error(w.message);
}

/** A wait ended by its order's delivery closes with the reason filed
 * beside its list (ask-over.mjs). */
async function closeEnded(h: ProdHost, client: string, file: string,
  list: string) {
  const at = path.join(folderOf(list), "closed.json");
  if (!fs.existsSync(at)) return;
  for (const r of JSON.parse(fs.readFileSync(at, "utf8")) as
    (Row & { why: string })[]) {
    // the order says whose the row is, as when it was raised
    const owner = client === OWN && r.order
      ? await ownerOfJob(h, r.order) ?? OWN : client;
    const got = await h.ports.store.get(owner, "alarm",
      `talk-held/${rowsPrefix(file)}${r.order} ${r.matter}`);
    if (!got.ok || got.record.closedAt) continue;
    const w = await h.ports.store.replace(owner, "alarm", { ...got.record,
      closedAt: h.time.iso(), closedWhy: r.why }, got.version);
    if (!w.ok) throw new Error(w.message);
  }
}

/** Raises each row's alarm; their subjects go into `live`. A list that
 * cannot be read keeps what it told: its prefix goes into `live`. */
async function tell(h: ProdHost, root: string, file: string,
  live: Set<string>, floorRun?: FloorRun) {
  const named = clientOf(file);
  // a folder of no known client is ours to see, and says which it is
  const client = named === OWN ? OWN
    : await clientNamed(h, named) ?? OWN;
  const lost = client === OWN && named !== OWN;
  const open = await unreadOf(h, client, file);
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
  await closeEnded(h, client, file, path.join(root, file));
  for (const r of rows) {
    // a covered row is told by the row that covers it
    if (r.kind !== "held" || !r.at || r.covered) continue;
    const job = r.order ?? "job unknown";
    const subject = `${rowsPrefix(file)}${job} ${r.matter}`;
    // a folder of no client: the order says whose the row is
    const found = client === OWN && r.order
      ? await ownerOfJob(h, r.order) : lost ? undefined : client;
    const owner = found ?? OWN;
    live.add(`${owner} ${subject}`);
    const times = await answered(h, owner, subject);
    const none = found ? "" : `owner not found (${path.dirname(file)}): `;
    const words = `job ${job}: ${none}${r.why}${
      times ? ` (answered ${times} time(s))` : ""}`;
    await raise(h, owner, subject, `job ${job}`, saying(words,
      ownOrderClient(job) !== undefined), r.at, r.order ?? undefined);
    if (r.order && r.matter) {
      await carry(h, owner, subject, folderOf(path.join(root, file)),
        r.order, r.matter, floorRun);
    }
  }
}

/** A row that is gone, or its whole list, closes its alarm: nothing waits,
 * so nothing more goes up (as an order's row does). */
async function closeGone(h: ProdHost, live: Set<string>) {
  const all = await h.ports.store.operatorViewClientIds();
  if (!all.ok) throw new Error("the clients could not be listed");
  const kept = [...live].filter((x) => x.endsWith(" "));
  for (const client of all.clients) {
    await apart(h, client, { kind: "job-rows", id: client }, async () => {
      const got = await h.ports.store.list(client, "alarm", (a) =>
        a.kind === "talk-held" && !a.closedAt && /^(list|unread) /
          .test(a.subject) && !live.has(`${client} ${a.subject}`)
        && !kept.some((p) => a.subject.startsWith(p)));
      if (!got.ok) throw new Error(got.message);
      for (const { record, version } of got.records) {
        const w = await h.ports.store.replace(client, "alarm",
          { ...record, closedAt: h.time.iso() }, version);
        if (!w.ok) throw new Error(w.message);
      }
    });
  }
}

export function jobRowsStep(h: ProdHost, env: Env = process.env,
  order?: OrderDeps, floorRun?: FloorRun): RunnerStep {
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
    for (const file of lists(root, await runJobNumbers(h, order))) {
      await tell(h, root, file, live, floorRun).catch((e) => {
        live.add(rowsPrefix(file)).add(prefixOf(file));
        failed.push(`${file}: ${String((e as Error)?.message ?? e)}`);
      });
    }
    // a jobs folder that is not there says nothing of its rows
    if (fs.existsSync(root)) await closeGone(h, live);
    if (failed.length) throw new Error(failed.join(" | "));
  } };
}
