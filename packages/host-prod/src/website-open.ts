// The website order's file, opened from the client's signed intake
// (LEDGER 4lc, 4lm). The flow's tools tick an order only when
// `<dir>/<client>/order.json` exists, and only the flow's own `init`
// writes it: this opens it through `init`, from the intake the chat
// signed (kept as a file by `handOver`), never by hand. A verified
// payment calls it before its payment is put on the file. A paid order
// with no signed intake is named, not faked.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { marketingChatKey } from "@payroll/contract";
import type { ProdHost } from "./build";
import { tellNotStarted } from "./paid-not-started";
import {
  applyPayments, filesIn, recordVerifiedPayment, writeAtomic,
  type OrderDeps,
} from "./runner-orders";
import {
  brandOnOrder, briefOnOrder, keepSignedIntake, keepUploads, namesOnOrder,
} from "./order-inputs";
import { markApp } from "./client-profile";
import { ensureJobFolder } from "./job-usage";
import { underOrderFile } from "./order-file-lock";
import { recordUploads } from "./site-assets";

export type Opened = { ok: true; file: string; opened: boolean }
  | { ok: false; code: "no-intake" | "refused" | "no-tools"
    | "other-order"; message: string };

type Flow = { main(argv: string[]): Promise<void> };
type Chat = { signedRef?: string;
  briefYes?: { order: string; at: string; by: string; hash: string } };

/** The chat's record of a client's website order: its signed intake's
 * file reference, when the chat was handed over. */
async function signedRefOf(h: ProdHost, client: string, order: string):
Promise<string | undefined> {
  const r = await h.ports.store.get(client, "intake-chat" as never,
    marketingChatKey(client, "website"));
  const st = r.ok ? (r.record as Chat & { order?: string }) : undefined;
  return st?.order === order ? st.signedRef : undefined;
}

/** The client's yes to the whole brief, recorded on the new order file
 * as its read-back; an order with no such yes stays held. */
async function keepYes(h: ProdHost, client: string, order: string,
  file: string) {
  const r = await h.ports.store.get(client, "intake-chat" as never,
    marketingChatKey(client, "website"));
  const yes = r.ok ? (r.record as Chat).briefYes : undefined;
  if (yes?.order !== order) return;
  const lib = await import(pathToFileURL(path.join(
    import.meta.dirname, "../../..", "tools/lib/read-back.mjs")).href) as {
    briefYesReadBack(o: object, y: object): object };
  const o = JSON.parse(fs.readFileSync(file, "utf8")) as object;
  writeAtomic(file, JSON.stringify(lib.briefYesReadBack(o, yes), null, 2));
}

/** The job number the sign-up opened for the order: the client's
 * pick and the revision rounds are filed under it, and the order's
 * port looks them up by the file's `jobNumber`. */
async function jobNumberOf(h: ProdHost, client: string, order: string):
Promise<string | undefined> {
  const l = await h.ports.store.list(client, "job" as never);
  if (!l.ok) return undefined;
  const row = l.records.map((r) => r.record as { number?: string;
    order?: string }).find((j) => j.order === order);
  return row?.number;
}

let turn: Promise<unknown> = Promise.resolve();

/** Runs one flow command; the flow sets `process.exitCode` to refuse.
 * The exit code and the log belong to the process, so commands take
 * turns. */
export function through(flow: Flow, argv: string[]) {
  const run = turn.then(() => alone(flow, argv));
  turn = run.catch(() => undefined);
  return run;
}

async function alone(flow: Flow, argv: string[]) {
  process.exitCode = 0;
  const lines: string[] = [];
  const log = console.log;
  console.log = (...a: unknown[]) => { lines.push(a.join(" ")); };
  try { await flow.main(argv); } finally { console.log = log; }
  const refused = process.exitCode !== 0;
  process.exitCode = 0;
  return { refused, lines };
}

/** What the website machine is told of a verified payment. */
export type PaidEvent = { client: string; order: string;
  event: { id: string; amountFils: number }; at: string };

/** The job number and the signed records on a new order file. */
async function keepRecords(h: ProdHost, p: PaidEvent, file: string) {
  const number = await jobNumberOf(h, p.client, p.order);
  if (!number) return;
  const o = JSON.parse(fs.readFileSync(file, "utf8")) as object;
  fs.writeFileSync(file, JSON.stringify({ ...o, jobNumber: number },
    null, 2) + "\n");
  await briefOnOrder(h, p.client, number, file);
}

/** The model door reads an order's brief and amendments under
 * `<jobs root>/<order id>`: the order's folder stands there. */
function linkOrder(root: string, order: string, dir: string) {
  const at = path.join(root, order);
  if (!/^[\w-]+$/.test(order) || fs.existsSync(at)) return;
  fs.mkdirSync(root, { recursive: true });
  fs.symlinkSync(dir, at);
}

/** What the site documents need of a new order on either concept path:
 * the client's trade name and the job's folder, under which every model
 * call is metered. Both are made once; a standing one is kept. */
async function readyForDocs(h: ProdHost, d: OrderDeps, client: string,
  file: string) {
  await namesOnOrder(h, client, file);
  brandOnOrder(file);
  markApp(file);
  const on = JSON.parse(fs.readFileSync(file, "utf8")) as
    { jobNumber?: string; orderId?: string };
  const job = on.jobNumber;
  const root = d.jobsRoot ?? process.env["MF_JOBS_ROOT"];
  if (!root) return;
  if (on.orderId) linkOrder(root, on.orderId, path.dirname(file));
  if (!job) return;
  const made = await ensureJobFolder(h.ports.store, root, client, job);
  if (!made.ok) console.warn(made.message);
  await recordUploads(h, client, job, path.dirname(file));
}

export const OTHER_ORDER = "another order's file stands";

/** True where the client's one order file stands and is not this
 * order's: a file that names no order is not this one's either. */
export function otherOrderStands(dir: string, client: string,
  order: string): boolean {
  const file = path.resolve(dir, client, "order.json");
  if (!fs.existsSync(file)) return false;
  const on = JSON.parse(fs.readFileSync(file, "utf8")) as
    { orderId?: string };
  return on.orderId !== order;
}

/** The order whose file stands, as far as the file names it. */
export function standingOrder(dir: string, client: string): string {
  const on = JSON.parse(fs.readFileSync(
    path.resolve(dir, client, "order.json"), "utf8")) as
    { orderId?: string; jobNumber?: string };
  return [on.orderId, on.jobNumber && `(${on.jobNumber})`]
    .filter(Boolean).join(" ");
}

/** The second order's row: paid, and another order's file in the way. */
export const tellOtherOrder = (h: ProdHost, client: string, order: string,
  first: string) => tellNotStarted(h, client, order, `order-file ${order}`,
  `${OTHER_ORDER}${first && `: ${first}`}. The client has heard nothing `
  + "yet: tell them.");

/** Opens the order file of a paid website order, once; a file that
 * stands is left as it is. Then records the verified payment and puts
 * every recorded payment on the file: the payment is kept before the
 * file exists, so none is lost to the order that has no file yet. */
export async function openWebsiteOrder(h: ProdHost, d: OrderDeps,
  dir: string, p: PaidEvent): Promise<Opened> {
  const flow = (d.flow ?? d.tools?.flow) as Flow | undefined;
  if (!flow) return { ok: false, code: "no-tools",
    message: "the flow's tools are not loaded" };
  const file = path.resolve(dir, p.client, "order.json");
  // every write of the file is under its lock; the payment, put on it
  // below, takes the lock for itself
  const alone = <T>(fn: () => Promise<T>) =>
    underOrderFile(h.db, p.client, fn);
  if (otherOrderStands(dir, p.client, p.order)) {
    return { ok: false, code: "other-order", message: OTHER_ORDER };
  }
  if (fs.existsSync(file)) {
    await alone(() => readyForDocs(h, d, p.client, file));
    await recordVerifiedPayment(h.db, p);
    await applyPayments(h, filesIn(dir));
    return { ok: true, file, opened: false };
  }
  const ref = await signedRefOf(h, p.client, p.order);
  if (!ref) return { ok: false, code: "no-intake",
    message: `no signed intake of order ${p.order}: the chat was not `
    + "handed over" };
  const bytes = await h.ports.files.read(p.client, ref);
  if (!bytes.ok) return { ok: false, code: "no-intake",
    message: bytes.message };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const signed = keepSignedIntake(path.dirname(file), bytes.bytes);
  await keepUploads(h, p.client, signed);
  const r = await alone(async () => through(flow, ["init", file,
    "--intake", signed,
    "--client", p.client, "--order-id", p.order,
    "--signed", "client-brief", ...(d.conceptPath === "council" ? []
      : ["--concept-path", "cards"])]));
  if (r.refused) {
    fs.rmSync(file, { force: true });
    return { ok: false, code: "refused", message: r.lines
      .filter((l) => l.startsWith("REFUSED")).join("; ")
      || "the flow refused to open the order" };
  }
  await alone(async () => {
    await keepRecords(h, p, file);
    await readyForDocs(h, d, p.client, file);
    await keepYes(h, p.client, p.order, file);
  });
  await recordVerifiedPayment(h.db, p);
  await applyPayments(h, filesIn(dir));
  return { ok: true, file, opened: true };
}
