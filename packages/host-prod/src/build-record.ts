// What the runner does with a built site of a job: the newest build on
// the order is filed for the client's review (WL-11) and published, and
// what our team must hear about it is told once (LEDGER 4qh).
import fs from "node:fs";
import path from "node:path";
import { marketingSaveVersion } from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { heldRow, rowOver } from "./held-row";
import { publishSite } from "./site-publish";
import { publicOf } from "./public-door";

export type Doc = { envelope: object; body: object };

export async function saveBuild(h: ProdHost, client: string, job: string,
  doc: Doc) {
  return marketingSaveVersion({ store: h.ports.store,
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

const keptPath = (s: Sync, n: number) =>
  path.join(path.dirname(s.file), "docs", `website-build-${n}.json`);

function keepDoc(s: Sync, n: number, doc: Doc): void {
  const kept = keptPath(s, n);
  if (fs.existsSync(kept)) return;
  fs.mkdirSync(path.dirname(kept), { recursive: true });
  fs.writeFileSync(kept, JSON.stringify(doc, null, 2) + "\n");
}

/** The build's document: kept beside the order, else the step's own. */
function docOf(s: Sync, n: number): Doc | undefined {
  const kept = keptPath(s, n);
  return fs.existsSync(kept)
    ? JSON.parse(fs.readFileSync(kept, "utf8")) as Doc : s.doc;
}

/** Why the filing was refused; null once the document stands. */
async function saveOnce(h: ProdHost, s: Sync, doc: Doc):
Promise<string | null> {
  const version = (doc.envelope as { version?: number }).version;
  const had = await h.ports.store.list(s.client, "document", (d) =>
    d.jobNumber === s.job && d.envelope.artifact === "website-build"
    && d.envelope.version === version);
  if (had.ok && had.records.length > 0) return null;
  const r = await saveBuild(h, s.client, s.job, doc);
  return r.ok ? null : `${r.code}: ${r.message}`;
}

/** A change the client asked is being made: the client keeps seeing the
 * build they were shown until the reviewer has passed the new one. */
const unjudged = (file: string) => {
  try { return !!JSON.parse(fs.readFileSync(file, "utf8")).changeRound; }
  catch { return false; }
};

/** Saves and publishes the newest build unless that was done: idempotent
 * from the order file, so a step that failed after building, or a crash,
 * is made good at the next pass. */
export async function syncBuild(h: ProdHost, s: Sync): Promise<void> {
  const built = newestBuild(s.file);
  if (!built || unjudged(s.file)) return;
  const key = `${s.client}:${s.job}`;
  const seen = await h.db.query("select value from host_kv where area = "
    + "'runner-built' and key = $1", [key]);
  const served = s.builds
    && path.join(s.builds, s.job.toLowerCase());
  if (String(seen.rows[0]?.value) === built.stamp
    && (!served || fs.existsSync(served))) return;
  const doc = docOf(s, built.n);
  const refused = doc ? await saveOnce(h, s, doc) : null;
  if (doc && refused) {
    // not marked done: the next pass files it again from this copy
    keepDoc(s, built.n, doc);
    await heldRow(h, s.client, `build-filing ${s.job}`, "your website",
      `Build ${s.job} is not filed for review.`, refused, s.job);
    await tellOnce(h, s.client, `filing:${key}:${built.stamp}`,
      ["build-not-filed", s.job.toLowerCase()],
      `build not filed for review, ${key}: ${refused}`);
    return;
  }
  if (doc) {
    await rowOver(h, s.client, `build-filing ${s.job}`, "the build is filed");
  }
  publishSite(s.builds, s.job, path.dirname(s.file),
    await publicOf(h.ports.store, s.client));
  await h.db.query("insert into host_kv values ('runner-built', $1, $2, "
    + "$3) on conflict (area, key) do update set value = excluded.value, "
    + "updated_at = excluded.updated_at", [key, built.stamp,
    h.time.iso()]);
}

export type Teller = Pick<ProdHost, "db" | "ports" | "time">;

/** One word to our team for one mark, however often the runner passes. */
export async function tellOnce(h: Teller, client: string, mark: string,
  refersTo: string[], line: string): Promise<void> {
  const first = await h.db.query("insert into host_kv values "
    + "('runner-held', $1, '1', $2) on conflict (area, key) do nothing "
    + "returning key", [mark, h.time.iso()]);
  if (first.rows.length === 0) return;
  console.warn(line);
  await h.ports.notify.put(client, { to: { kind: "operator" },
    kind: "to-read", refersTo });
}

/** How many builds stand on the order file. */
export const buildsOn = (file: string) => newestBuild(file)?.n ?? 1;

/** A later build that still differs is a new opening, and told as one. */
export const tellDiffers = (h: Teller, client: string, job: string,
  why: string, builds: number) => tellOnce(h, client,
  `match:${client}:${job}:${why}${builds > 1 ? `-o${builds - 1}` : ""}`,
  ["build-differs", job.toLowerCase()],
  `build differs for ${client} ${job}: ${why}`);

/** A build nothing is asked about yet (the owner judges it, or a hold
 * stands): our team hears of it once for each build record. */
export const tellWaits = (h: Teller, client: string, job: string,
  build: string, why: string) => tellOnce(h, client,
  `waits:${client}:${job}:${build}`, ["build-waits", job.toLowerCase()],
  `build waits for ${client} ${job}: ${why}`);
