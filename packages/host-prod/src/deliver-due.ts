// The zip of a finished site with no host yet: published, held to the
// approved build, its assets recorded, then delivered once. One order
// that cannot go out is told to our team and holds back no other.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { readBuildFilesOf } from "@payroll/marketing-site-deploy";
import type { WebsiteOrderPorts } from "@payroll/marketing-worker-service";
import { marketingRecordAsset } from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { eachClient } from "./each-client";
import { releaseHeld, tellHeld } from "./release-hold";
import { websiteOrders, type OrderDeps, writeAtomic } from "./runner-orders";
import { underOrderFile } from "./order-file-lock";
import { fileSiteAssets } from "./site-assets";
import { publishSite } from "./site-publish";
import { linkCommerce } from "./commerce-site";
import { receiveSite } from "./form-receiver";

export type Deliver = (i: { client: string; job: string; version: number;
  name: string; order: string;
  files: { path: string; bytes: Uint8Array }[] }) =>
  Promise<{ ok: boolean; code?: string; message?: string }>;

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

/** The order file says the files are with the client, so the order is
 * done: we never host or launch a client's site. */
export function markDelivered(h: ProdHost, client: string, file: string,
  at: string): Promise<void> {
  return underOrderFile(h.db, client, () => {
    const order = JSON.parse(fs.readFileSync(file, "utf8")) as object;
    writeAtomic(file, `${JSON.stringify({ ...order,
      delivered: { at } }, null, 2)}\n`);
  });
}

const done = (h: ProdHost, key: string) => h.db.query("insert into "
  + "host_kv values ('runner-done', $1, '1', $2) on conflict (area, key) "
  + "do nothing", [key, h.time.iso()]);

const shaOf = (files: { path: string; bytes: Uint8Array }[]) =>
  files.reduce((s, f) => s.update(f.path).update(f.bytes),
    createHash("sha256")).digest("hex");

type Due = OrderDeps & { deliver: Deliver; builds: string };

const builtFiles = (root: string, job: string) => {
  try {
    return readBuildFilesOf({ root, name: job.toLowerCase() });
  } catch { return []; /* no build yet */ }
};

/** The job number when the zip went out now; null otherwise. */
async function deliverOne(h: ProdHost, d: Due, c: string, id: string,
  port: WebsiteOrderPorts): Promise<string | null> {
  if ((await port.state(c, id)).step !== "hosting") return null;
  const file = d.files(c)[id]!;
  const job = d.tools.jobNumberOf(file, id);
  const served = path.join(d.builds, job.toLowerCase());
  if (d.builds && !fs.existsSync(served)) {
    publishSite(d.builds, job, path.dirname(file));
  }
  const built = builtFiles(d.builds, job);
  // the whole folder goes in the zip: pictures and styles too
  if (!built.some((f) => /\.html?$/i.test(f.path))) return null;
  const key = `deliver:${c}:${job}`;
  const seen = await h.db.query("select 1 from host_kv where area = "
    + "'runner-done' and key = $1", [key]);
  if (seen.rows.length > 0) return null;
  // the folder must still be the one approved (4qh)
  if (await releaseHeld(h, { client: c, job, file, builds: d.builds })) {
    return null;
  }
  await fileHeroAsset(h, c, job, file, built);
  await fileSiteAssets(h, c, job, path.dirname(file), built);
  // the client hosts the zip: its forms post to our receiver
  // and link to their booking page and shop, from what they saved
  const sent = await receiveSite(h, { client: c, job,
    files: await linkCommerce(h, c, built),
    orderDir: path.dirname(file),
    email: async () => {
      const a = await h.ports.store.get(c, "signup-account", c);
      return a.ok ? a.record.email : null;
    } });
  if (!sent.ok) {
    await tellHeld(h, c, job, sent.message);
    return null;
  }
  // 5co: the reviewer is paid; files it has refused are not asked again
  const looked = `look:${c}:${job}:${shaOf(sent.files)}`;
  const refused = await h.db.query("select 1 from host_kv where area = "
    + "'runner-done' and key = $1", [looked]);
  if (refused.rows.length > 0) return null;
  const r = await d.deliver({ client: c, job, version: 1,
    name: `${c}-site`, order: file, files: sent.files });
  if (!r.ok) {
    if (r.code === "look-gate") await done(h, looked);
    await tellHeld(h, c, job, r.message ?? "the delivery was refused");
    return null;
  }
  await done(h, key);
  await markDelivered(h, c, file, h.time.iso());
  return job;
}

/** A built site of an approved order with no host yet is delivered as a
 * zip (once for the job): the client gets it with the set-up guides. */
export async function deliverDue(h: ProdHost, d: Due):
Promise<string[]> {
  const out: string[] = [];
  const all = await h.ports.store.operatorViewClientIds();
  await eachClient(all.ok ? all.clients : [], async (c) => {
    const port = websiteOrders(h, d);
    for (const id of await port.orders(c)) {
      try {
        const job = await deliverOne(h, d, c, id, port);
        if (job) out.push(job);
      } catch (e) {
        await tellHeld(h, c, id, (e as Error).message);
      }
    }
  });
  return out;
}
