// LEDGER 4qh in the app: the approve button is held by the same
// decision as the flow tool's approve command (tools/lib/
// build-match.mjs), read from the order's own record. The client is
// told only that our checks are not finished; the reason is logged for
// our team.
import { keptFolder }
  from "@payroll/marketing-worker-service/kept-folder";
import { untilFree } from "../../../../tools/lib/file-lock.mjs";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { HostKit } from "./kit";

type Gate = {
  buildMatchProblems(order: object, version: number, file: string,
    o: { pictured: boolean; copy: string | null }): string[];
  releaseProblems(order: object, file: string,
    o: { pictured: boolean; copy: string | null }): string[];
  deliveredCopy(job: string, root: string): string | null;
  PICTURE_DOCS: string[];
};

const repo = () => process.env["MARKETING_REPO_ROOT"]
  ?? path.resolve(process.cwd(), "../..");
let gate: Promise<Gate> | undefined;
const load = () => (gate ??= import(/* webpackIgnore: true */
  /* turbopackIgnore: true */
  pathToFileURL(path.join(repo(), "tools/lib/build-match.mjs")).href)
  .then((m) => m as unknown as Gate));

function orderOf(client: string) {
  const dir = process.env["MARKETING_ORDERS_DIR"];
  const file = dir ? path.resolve(dir, client, "order.json") : "";
  return file && fs.existsSync(file) ? { file,
    order: JSON.parse(fs.readFileSync(file, "utf8")) as object }
    : { file: "", order: {} };
}

type Print = { launchPrint(order: object, file: string):
  { fingerprint: string; inbox: string | null } | null };

/** What the job page shows for approval now, read from the order's own
 * build; null when the job has no built site on disk. */
export async function shownLaunch(client: string, job: string) {
  const { file, order } = orderOf(client);
  const named = (order as { jobNumber?: string }).jobNumber;
  if (!file || (named && named !== job)) return null;
  const m = await import(/* webpackIgnore: true */
    /* turbopackIgnore: true */
    pathToFileURL(path.join(repo(), "tools/lib/launch-print.mjs")).href);
  return (m as unknown as Print).launchPrint(order, file);
}

/** The fingerprint of what stands for the job; undefined when nothing
 * of it is on disk to compare an approval with. */
export const standsNow = async (client: string, job: string) =>
  (await shownLaunch(client, job))?.fingerprint;

/** Where the order's approval no longer counts for its newest build, the
 * time it was given: one no later than that is to be given again. */
export async function voidedAt(client: string) {
  const { order } = orderOf(client);
  const approved = (order as { approved?: { at?: string } }).approved;
  if (!approved) return undefined;
  const folder = await import(/* webpackIgnore: true */
    /* turbopackIgnore: true */ pathToFileURL(path.join(repo(),
      "tools/lib/build-folder.mjs")).href) as {
    approvalStands(order: object): boolean };
  return folder.approvalStands(order) ? undefined : approved.at;
}

export const HELD = { ok: false as const, code: "final-check",
  message: "our final checks are not finished" };

type Read = { file: string; order: object; pictured: boolean;
  copy: string | null };

/** What the gate reads for a job. With no order file and no concept
 * document nothing can be compared: only a job of a kind without
 * pictures passes such a gate. */
async function readFor(g: Gate, k: HostKit, client: string,
  job: string): Promise<Read | "none"> {
  const docs = await k.ports.store.list(client, "document", (x) =>
    x.jobNumber === job && g.PICTURE_DOCS.includes(x.envelope.artifact));
  if (!docs.ok) throw new Error("the job's documents are unreadable");
  const { file, order } = orderOf(client);
  const pictured = docs.records.length > 0;
  if (!file && !pictured) {
    const j = await k.ports.store.get(client, "job", job);
    if (j.ok && j.record.kind !== "website") return "none";
    throw new Error("no order file and no concept document: nothing to "
      + "compare the build with");
  }
  // the same folder the job page deploys from (job-delivery.ts)
  const copy = g.deliveredCopy(job, keptFolder("MARKETING_BUILDS_DIR"));
  return { file, order, pictured, copy };
}

/** `check`'s faults over what the gate reads: the refusal, or null. */
async function held(k: HostKit, client: string, job: string,
  what: string, check: (g: Gate, r: Read) => string[]) {
  try {
    const g = await load();
    const r = await readFor(g, k, client, job);
    const bad = r === "none" ? [] : check(g, r);
    if (bad.length === 0) return null;
    console.error(`${what} held for ${client} ${job}: ${bad.join("; ")}`);
  } catch (e) {
    console.error(`${what} held for ${client} ${job}`, e);
  }
  return HELD;
}

/** Refused when what stands is no longer what the client approved. */
async function outdated(k: HostKit, client: string, job: string) {
  const now = await standsNow(client, job);
  if (now === undefined) return null;
  const all = await k.ports.store.list(client, "job-approval",
    (x) => x.jobNumber === job);
  const last = all.ok ? all.records.map((x) => x.record).sort((x, y) =>
    x.version - y.version || x.at.localeCompare(y.at)).at(-1) : undefined;
  if (last?.fingerprint === now) return null;
  console.error(`release held for ${client} ${job}: not what was approved`);
  return HELD;
}

/** The refusal for this version of the client's job, or null. */
export const buildGate = (k: HostKit, client: string, job: string,
  version: number) => held(k, client, job, "approval", (g, r) =>
  g.buildMatchProblems(r.order, version, r.file, r));

/** The refusal of the zip (made or downloaded), or null: the folder must
 * still be the approved one. A refusal is told to our team. */
/** The gate, run again while a dead server's file lock stands. */
export const releaseGate = (k: HostKit, client: string, job: string) =>
  untilFree(() => releaseOnce(k, client, job));

async function releaseOnce(k: HostKit, client: string, job: string) {
  const no = await held(k, client, job, "release", (g, r) =>
    g.releaseProblems(r.order, r.file, r))
    ?? await outdated(k, client, job);
  if (no) {
    await k.ports.notify.put(client, { to: { kind: "operator" },
      kind: "to-read", refersTo: ["release-held", job.toLowerCase()] });
  }
  return no;
}
