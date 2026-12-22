// What the runner does with a built site of a job: the newest build on
// the order is filed for the client's review (WL-11) and published, and
// what our team must hear about it is told once (LEDGER 4qh).
import fs from "node:fs";
import path from "node:path";
import { marketingSaveVersion } from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { publishSite } from "./site-publish";

export type Doc = { envelope: object; body: object };

export async function saveBuild(h: ProdHost, client: string, job: string,
  doc: Doc): Promise<void> {
  await marketingSaveVersion({ store: h.ports.store,
    now: h.time.iso } as never, { kind: "agent", id: "web-developer" },
  { client, jobNumber: job, envelope: { ...doc.envelope, client },
    body: doc.body });
}

type Sync = { builds: string | undefined; client: string;
  job: string; file: string; doc?: Doc | undefined };
type Built = { artifact?: string; buildDir?: string; finished?: string };

/** The newest build record of the order file: its number and stamp. */
function newestBuild(file: string) {
  let records: Built[] = [];
  try { records = JSON.parse(fs.readFileSync(file, "utf8")).records
    ?? []; } catch { return null; }
  const all = records.filter((r) => r.artifact === "website-build"
    && r.buildDir);
  const last = all.at(-1);
  return last ? { n: all.length, stamp:
    `${all.length}|${last.buildDir}|${last.finished ?? ""}` } : null;
}

/** The build's document: kept beside the order, else the step's own. */
function docOf(s: Sync, n: number): Doc | undefined {
  const kept = path.join(path.dirname(s.file), "docs",
    `website-build-${n}.json`);
  return fs.existsSync(kept)
    ? JSON.parse(fs.readFileSync(kept, "utf8")) as Doc : s.doc;
}

async function saveOnce(h: ProdHost, s: Sync, doc: Doc) {
  const version = (doc.envelope as { version?: number }).version;
  const had = await h.ports.store.list(s.client, "document", (d) =>
    d.jobNumber === s.job && d.envelope.artifact === "website-build"
    && d.envelope.version === version);
  if (had.ok && had.records.length > 0) return;
  await saveBuild(h, s.client, s.job, doc);
}

/** Saves and publishes the newest build unless that was done: idempotent
 * from the order file, so a step that failed after building, or a crash,
 * is made good at the next pass. */
export async function syncBuild(h: ProdHost, s: Sync): Promise<void> {
  const built = newestBuild(s.file);
  if (!built) return;
  const key = `${s.client}:${s.job}`;
  const seen = await h.db.query("select value from host_kv where area = "
    + "'runner-built' and key = $1", [key]);
  const served = s.builds
    && path.join(s.builds, s.job.toLowerCase());
  if (String(seen.rows[0]?.value) === built.stamp
    && (!served || fs.existsSync(served))) return;
  const doc = docOf(s, built.n);
  if (doc) await saveOnce(h, s, doc);
  publishSite(s.builds, s.job, path.dirname(s.file));
  await h.db.query("insert into host_kv values ('runner-built', $1, $2, "
    + "$3) on conflict (area, key) do update set value = excluded.value, "
    + "updated_at = excluded.updated_at", [key, built.stamp,
    h.time.iso()]);
}

type Teller = Pick<ProdHost, "db" | "ports" | "time">;

/** One word to our team for one mark, however often the runner passes. */
async function tellOnce(h: Teller, client: string, mark: string,
  refersTo: string[], line: string): Promise<void> {
  const first = await h.db.query("insert into host_kv values "
    + "('runner-held', $1, '1', $2) on conflict (area, key) do nothing "
    + "returning key", [mark, h.time.iso()]);
  if (first.rows.length === 0) return;
  console.warn(line);
  await h.ports.notify.put(client, { to: { kind: "operator" },
    kind: "to-read", refersTo });
}

export const tellDiffers = (h: Teller, client: string, job: string,
  why: string) => tellOnce(h, client, `match:${client}:${job}:${why}`,
  ["build-differs", job.toLowerCase()],
  `build differs for ${client} ${job}: ${why}`);

/** A build nothing is asked about yet (the owner judges it, or a hold
 * stands): our team hears of it once for each build record. */
export const tellWaits = (h: Teller, client: string, job: string,
  build: string, why: string) => tellOnce(h, client,
  `waits:${client}:${job}:${build}`, ["build-waits", job.toLowerCase()],
  `build waits for ${client} ${job}: ${why}`);
