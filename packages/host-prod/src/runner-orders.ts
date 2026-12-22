// The website order in the runner (LEDGER 4rn, 4rp, 4qt, 4rx): the
// order port over the flow's own functions and the order's file, with
// the client's locked pick joined from the store; a verified payment
// that moves the order within one tick; the zip, with its set-up guides,
// when a site reaches delivery. The flow's functions are the repository's
// own (tools/lib), loaded when the runner starts.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { readBuildFilesOf } from "@payroll/marketing-site-deploy";
import type { WebsiteOrderPorts } from "@payroll/marketing-worker-service";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { paymentRecord } from "@payroll/marketing-signup";
import {
  marketingRecordAsset, marketingSaveVersion,
} from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { fileCardDocs } from "./card-filing";
import { fileSiteAssets } from "./site-assets";
import { publishSite } from "./site-publish";
import { ensureJobFolder } from "./job-usage";
import { releaseHeld } from "./release-hold";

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
    const root = d.jobsRoot ?? process.env["MF_JOBS_ROOT"];
    if (!file || !root) return;
    const made = await ensureJobFolder(h.ports.store, root, c,
      d.tools.jobNumberOf(file, id));
    if (!made.ok) console.warn(made.message);
  };
  return { orders: (c) => of(c).orders(c),
    state: async (c, id) => {
      const s = await of(c).state(c, id);
      await fileCards(c, id);
      return s;
    },
    maySpend: (c, id, step) => of(c).maySpend(c, id, step),
    judge: async (c, id, step) => {
      await jobFolder(c, id);
      return of(c).judge!(c, id, step);
    },
    run: async (c, id, step, at) => {
      await jobFolder(c, id);
      const r = await of(c).run(c, id, step, at) as { ok: boolean;
        doc?: { envelope: object; body: object } };
      // the built site is the job's website-build document, so the
      // change chat and the client's review find it (WL-11)
      if (step === "website-build" && r.ok && r.doc) {
        await marketingSaveVersion({ store: h.ports.store,
          now: h.time.iso } as never, { kind: "agent",
          id: "web-developer" }, { client: c, jobNumber: d.tools
          .jobNumberOf(d.files(c)[id]!, id), envelope: { ...r.doc
          .envelope, client: c }, body: r.doc.body });
      }
      if (step === "website-build" && r.ok) {
        const file = d.files(c)[id]!;
        publishSite(d.builds, d.tools.jobNumberOf(file, id),
          path.dirname(file));
      }
      return r as never;
    } };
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
    throw e;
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

/** Puts every recorded payment on its order file, as the record the
 * call-back's builder makes; the clients whose order it moved. */
export async function applyPayments(db: SqlRunner, files: Files):
Promise<string[]> {
  const rows = (await db.query("select key, value from host_kv where area "
    + "= $1 order by updated_at", [area])).rows;
  const touched = new Set<string>();
  for (const r of rows) {
    const e = JSON.parse(String(r.value)) as { client: string;
      order: string; event: VerifiedEvent; at: string };
    const file = fileOfOrder(files(e.client), e.order);
    if (file) {
      let o: { orderId?: string; payments?: { event?: { id?: string } }[] };
      // an unreadable file keeps its payment and holds back no other's
      try { o = JSON.parse(fs.readFileSync(file, "utf8")); }
      catch { continue; }
      const id = o.orderId ?? e.order;
      const list = o.payments ?? [];
      if (!list.some((p) => p.event?.id === e.event.id)) {
        writeAtomic(file, JSON.stringify({ ...o, orderId: id,
          payments: [...list, paymentRecord(id, e.event, e.at)] },
        null, 2) + "\n");
      }
      touched.add(e.client);
    } else continue; // no file holds the order yet: keep the payment
    await db.query("delete from host_kv where area = $1 and key = $2",
      [area, String(r.key)]);
  }
  return [...touched];
}

/** A page's address as its place in a zip: `/` is `index.html`, `/a/`
 * is `a/index.html`. */
export const zipPath = (address: string) => {
  const p = address.replace(/^\/+/, "");
  return p === "" || p.endsWith("/") ? `${p}index.html` : p;
};

export type Deliver = (i: { client: string; job: string; version: number;
  name: string; files: { path: string; bytes: Uint8Array }[] }) =>
  Promise<{ ok: boolean }>;

type Made = { artifact?: string; loop?: { job?: string;
  render?: { model?: string; route?: string } } };

/** The hero picture the build copied beside index.html is a picture we
 * made: its asset record (model, route, the loop record's id) is read
 * from the order's picture step and filed once, so the zip's licence
 * lines can name it. A record already filed is not filed again. */
async function fileHeroAsset(h: ProdHost, client: string, job: string,
  orderFile: string, built: { path: string; bytes: Uint8Array }[]):
  Promise<void> {
  const hero = built.find((f) => /-hero-picture\.[a-z]+$/.test(f.path));
  if (!hero) return;
  let records: Made[] = [];
  try { records = JSON.parse(fs.readFileSync(orderFile, "utf8")).records
    ?? []; } catch { return; }
  const made = [...records].reverse().find((r) => r.artifact
    === "website-concept-pictures" && r.loop?.render?.model);
  const r = made?.loop?.render;
  if (!made?.loop?.job || !r?.model || !r.route) return;
  await marketingRecordAsset(h.ports.store, { client, jobNumber: job,
    path: hero.path, origin: "made", model: r.model, route: r.route,
    loop: made.loop.job, sha256: createHash("sha256")
      .update(hero.bytes).digest("hex"), at: h.time.iso() } as never);
}

/** A built site of an approved order with no host yet is delivered as a
 * zip (once for the job): the client gets it with the set-up guides. */
export async function deliverDue(h: ProdHost, d: OrderDeps & {
  deliver: Deliver; builds: string }): Promise<string[]> {
  const out: string[] = [];
  const all = await h.ports.store.operatorViewClientIds();
  for (const c of all.ok ? all.clients : []) {
    const port = websiteOrders(h, d);
    for (const id of await port.orders(c)) {
      if ((await port.state(c, id)).step !== "hosting") continue;
      const job = d.tools.jobNumberOf(d.files(c)[id]!, id);
      const served = path.join(d.builds, job.toLowerCase());
      if (d.builds && !fs.existsSync(served)) {
        publishSite(d.builds, job, path.dirname(d.files(c)[id]!));
      }
      let built: ReturnType<typeof readBuildFilesOf> = [];
      try { built = readBuildFilesOf({ root: d.builds,
        name: job.toLowerCase() }); } catch { /* no build yet */ }
      // the whole folder goes in the zip: pictures and styles too
      if (!built.some((f) => /\.html?$/i.test(f.path))) continue;
      const key = `deliver:${c}:${job}`;
      const seen = await h.db.query("select 1 from host_kv where area = "
        + "'runner-done' and key = $1", [key]);
      if (seen.rows.length > 0) continue;
      // the folder must still be the one approved (4qh)
      const no = await releaseHeld(h, { client: c, job,
        file: d.files(c)[id]!, builds: d.builds });
      if (no) continue;
      await fileHeroAsset(h, c, job, d.files(c)[id]!, built);
      await fileSiteAssets(h, c, job, path.dirname(d.files(c)[id]!),
        built);
      const r = await d.deliver({ client: c, job, version: 1,
        name: `${c}-site`, files: built });
      if (!r.ok) continue;
      await h.db.query("insert into host_kv values ('runner-done', $1, "
        + "'1', $2) on conflict (area, key) do nothing",
      [key, h.time.iso()]);
      out.push(job);
    }
  }
  return out;
}
