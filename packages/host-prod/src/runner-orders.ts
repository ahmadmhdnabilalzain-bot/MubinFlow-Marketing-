// The website order in the runner (LEDGER 4rn, 4rp, 4qt, 4rx): the
// order port over the flow's own functions and the order's file, with
// the client's locked pick joined from the store; a verified payment
// that moves the order within one tick; the zip, with its set-up guides,
// when a site reaches delivery. The flow's functions are the repository's
// own (tools/lib), loaded when the runner starts.
import { apart, type Host } from "./each-record";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { WebsiteOrderPorts }
  from "@payroll/marketing-worker-service";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { paymentRecord } from "@payroll/marketing-signup";
import { forOrder } from "./order-words";
import type { ProdHost } from "./build";
import {
  buildsOn, syncBuild, tellDiffers, tellWaits, type Doc,
} from "./build-record";
import { fileCardDocs } from "./card-filing";
import { fileOrder, orderProfile, profileHold } from "./client-profile";
import { eachClient } from "./each-client";
import { ifOrderFileFree, underOrderFile } from "./order-file-lock";
import { ensureJobFolder } from "./job-usage";
import { toolsHold } from "./outside-tools";

type Files = (client: string) => Record<string, string>;
type Tools = { port: (c: string, f: Record<string, string>, flow: unknown,
  dry: boolean, makers: object, picks: unknown) => WebsiteOrderPorts;
  picks: (store: unknown, now: () => string) => unknown;
  jobNumberOf: (file: string, id: string) => string;
  flow: unknown };

const repo = path.resolve(import.meta.dirname, "../../..");
const load = async (f: string) => import(pathToFileURL(
  path.join(repo, f)).href) as Promise<Record<string, unknown>>;

/** The flow's functions from tools/lib, or null when they are not
 * there (an image with no tools folder). */
export async function loadTools(): Promise<Tools | null> {
  if (!fs.existsSync(path.join(repo, "tools/lib/website-order-port.mjs"))) {
    return null;
  }
  const p = await load("tools/lib/website-order-port.mjs");
  const k = await load("tools/lib/pick-lock.mjs");
  const f = await load("tools/visual-flow.mjs");
  return { port: p.websiteOrderPort as Tools["port"],
    jobNumberOf: p.jobNumberOf as Tools["jobNumberOf"],
    picks: k.storePicks as Tools["picks"], flow: f };
}

/** One folder for each client: `<dir>/<client>/order.json`. The order
 * is keyed by the job number its file carries (WL-15), so the rules
 * read it as `client/job`; the client's id stands for a file not yet
 * numbered. */
export const filesIn = (dir: string): Files => (c) => {
  const f = path.resolve(dir, c, "order.json");
  if (!fs.existsSync(f)) return {};
  let job: unknown;
  try { job = JSON.parse(fs.readFileSync(f, "utf8")).jobNumber; }
  catch { /* an unreadable file keeps the client's key */ }
  return { [typeof job === "string" && job ? job : c]: f };
};

export type OrderDeps = { files: Files; tools: Tools; makers?: object;
  flow?: unknown; dry?: boolean;
  /** The concept path new orders open on: the five cards (LEDGER 4yg)
   * unless a walk of the older council path names it. */
  conceptPath?: "cards" | "council";
  /** Where the jobs' folders are (`MF_JOBS_ROOT`). */
  jobsRoot?: string;
  /** Where finished sites are served from (`MARKETING_BUILDS_DIR`). */
  builds?: string | undefined };

type Ran = { ok: boolean; message?: string; told?: boolean;
  waits?: string; doc?: Doc };

/** The jobs table's website-order port, over every client's order file,
 * with the client's own pick joined at its lock. */
export function websiteOrders(h: ProdHost, d: OrderDeps):
WebsiteOrderPorts {
  const of = (c: string) => d.tools.port(c, d.files(c),
    d.flow ?? d.tools.flow, d.dry ?? false, d.makers ?? {},
    d.tools.picks(h.ports.store, h.time.iso));
  /** The card records the order has finished reach the store; a
   * restart between a step and its filing is made good here. */
  const fileCards = async (c: string, id: string) => {
    const file = d.files(c)[id];
    if (file) {
      await fileCardDocs(h, c, d.tools.jobNumberOf(file, id), file);
    }
  };
  /** A step meters its calls under the job's folder, on either concept
   * path, so it stands before the step runs. */
  const jobFolder = async (c: string, id: string) => {
    const file = d.files(c)[id];
    // the flow's tools read the client's profile beside the order (4zq)
    if (file) await orderProfile(h, c, file);
    const root = d.jobsRoot ?? process.env["MF_JOBS_ROOT"];
    if (!file || !root) return;
    const made = await ensureJobFolder(h.ports.store, root, c,
      d.tools.jobNumberOf(file, id));
    if (!made.ok) console.warn(made.message);
  };
  /** The newest build is the job's website-build document, so the
   * change chat and the client's review find it (WL-11), and it is the
   * one published. */
  const built = async (c: string, id: string, doc?: Doc) => {
    const file = d.files(c)[id];
    if (file) {
      await syncBuild(h, { builds: d.builds, client: c, file, doc,
        job: d.tools.jobNumberOf(file, id) });
    }
  };
  /** `work` with the order in hand: its rulings read its records. */
  const inHand = <T>(c: string, id: string, work: () => T) => {
    const file = d.files(c)[id];
    const own = file && fs.existsSync(file) ? (JSON.parse(
      fs.readFileSync(file, "utf8")) as { orderId?: string }).orderId
      : undefined;
    return forOrder(h, c, own ?? id, "website", work);
  };
  const alone = <T>(c: string, fn: () => Promise<T>) =>
    underOrderFile(h.db, c, fn);
  return { orders: (c) => of(c).orders(c),
    state: (c, id) => alone(c, async () => {
      const s = await inHand(c, id, () => of(c).state(c, id));
      // a pick or approval just taken onto the order (4zq)
      const file = d.files(c)[id];
      if (file) await fileOrder(h, c, file);
      await fileCards(c, id);
      await built(c, id);
      return s;
    }),
    maySpend: async (c, id, step) => {
      // an order waits for a tool this host lacks, never fails on it
      const file = d.files(c)[id];
      const why = await toolsHold(h, "website")
        ?? (file ? profileHold(file) : null);
      return why ? { ok: false, reason: why }
        : of(c).maySpend(c, id, step);
    },
    // the answer to a held row reaches the order's own tools
    release: (c, id, said) => alone(c, async () => {
      await inHand(c, id, async () => of(c).release?.(c, id, said));
    }),
    judge: (c, id, step) => alone(c, async () => {
      await jobFolder(c, id);
      return inHand(c, id, () => of(c).judge!(c, id, step));
    }),
    run: (c, id, step, at) => alone(c, async () => {
      await jobFolder(c, id);
      const r = await inHand(c, id,
        () => of(c).run(c, id, step, at)) as Ran;
      await built(c, id, r.doc);
      const job = d.tools.jobNumberOf(d.files(c)[id]!, id);
      // what still differs after the repairs, or waits, is told once
      if (r.told) {
        await tellDiffers(h, c, job, r.message ?? "",
          buildsOn(d.files(c)[id]!));
      }
      if (r.waits) {
        await tellWaits(h, c, job, r.waits, r.message ?? "");
      }
      return r as never;
    }) };
}

const area = "paid-events";

const idIn = (f: string): string | undefined => {
  try { return JSON.parse(fs.readFileSync(f, "utf8")).orderId; }
  catch { return undefined; }
};

/** The order's file among a client's: by its key, else by the order id
 * the file carries (a real order id is never the client's id), else the
 * client's one file that names no order yet. Never another's. */
export function fileOfOrder(all: Record<string, string>, order: string):
string | undefined {
  if (all[order]) return all[order];
  const files = Object.values(all);
  const named = files.find((f) => idIn(f) === order);
  if (named) return named;
  const bare = files.filter((f) => idIn(f) === undefined);
  return bare.length === 1 && files.length === 1 ? bare[0] : undefined;
}

/** The order file is replaced whole, never half written: the text goes
 * beside it and is renamed over it. */
export function writeAtomic(file: string, text: string): void {
  const tmp = `${file}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, file);
  } catch (e) {
    fs.rmSync(tmp, { force: true });
    // a disk that will not take it is away, not a bad record
    throw Object.assign(e as Error, { away: true });
  }
}

/** The verified event the payment work hands over (LEDGER 4qx): its id
 * and the sum the provider took, as the call-back settled them. */
export type VerifiedEvent = { id: string; amountFils: number };

/** The hook the payment work calls once it has verified a paid event
 * from the payment provider (never before): the order is paid at its
 * next tick, by a record that `paymentRecord` (the call-back's own
 * builder) makes from this event. A second call for the same event
 * changes nothing. */
export async function recordVerifiedPayment(db: SqlRunner, e: {
  client: string; order: string; event: VerifiedEvent; at: string }):
Promise<boolean> {
  const r = await db.query("insert into host_kv values ($1, $2, $3, $4) "
    + "on conflict (area, key) do nothing returning key", [area,
    `${e.client}/${e.order}/${e.event.id}`, JSON.stringify(e), e.at]);
  return r.rows.length > 0;
}

/** Writes one payment on its order file. True once the file on disk
 * shows it; false while no file holds the order, or cannot be read. */
function putOnFile(files: Files, e: { client: string; order: string;
  event: VerifiedEvent; at: string }): boolean {
  const file = fileOfOrder(files(e.client), e.order);
  if (!file) return false;
  type Paid = { orderId?: string; payments?: { event?: { id?: string } }[] };
  const shows = (o: Paid) =>
    o.payments?.some((p) => p.event?.id === e.event.id) ?? false;
  let o: Paid;
  // an unreadable file keeps its payment and holds back no other's
  try { o = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { return false; }
  if (!shows(o)) {
    const id = o.orderId ?? e.order;
    writeAtomic(file, JSON.stringify({ ...o, orderId: id,
      payments: [...o.payments ?? [], paymentRecord(id, e.event, e.at)] },
    null, 2) + "\n");
  }
  return shows(JSON.parse(fs.readFileSync(file, "utf8")) as Paid);
}

/** Puts every recorded payment on its order file, as the record the
 * call-back's builder makes; the clients whose order it moved. An order
 * a step is working on is left, with its row, for the next pass. */
export async function applyPayments(h: Host, files: Files):
Promise<string[]> {
  const db = h.db;
  const rows = (await db.query("select key, value from host_kv where area "
    + "= $1 order by updated_at", [area])).rows;
  const touched = new Set<string>();
  for (const r of rows) {
    // the key starts with the client, also where the value is broken
    const key = String(r.key), client = key.split("/")[0]!;
    await apart(h, client, { kind: "payment", id: key }, async () => {
      const e = JSON.parse(String(r.value)) as { client: string;
        order: string; event: VerifiedEvent; at: string };
      // no wait: the payment call-back comes through here too
      const put = await ifOrderFileFree(db, e.client, async () => {
        if (!putOnFile(files, e)) return;
        touched.add(e.client);
        await db.query("delete from host_kv where area = $1 and key = $2",
          [area, key]);
      });
      if (!put) console.warn(`payment of ${e.client}: the order is busy`);
    });
  }
  return [...touched];
}

/** A page's address as its place in a zip: `/` is `index.html`, `/a/`
 * is `a/index.html`. */
export const zipPath = (address: string) => {
  const p = address.replace(/^\/+/, "");
  return p === "" || p.endsWith("/") ? `${p}index.html` : p;
};

export { deliverDue, type Deliver } from "./deliver-due";
