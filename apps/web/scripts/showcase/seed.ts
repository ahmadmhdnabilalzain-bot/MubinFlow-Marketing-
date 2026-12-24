// Builds a neutral example client's world as real records in a run folder:
// a paid website order with its page idea, a social order whose posts
// and films were shown, and a month of read figures. Nothing is called
// and nothing is bought. Prints the folder.
// Every picture place is one flat grey: no stand-in picture. A test may
// bring its own files in SHOWCASE_ART.
//   npx tsx scripts/showcase/seed.ts
import { pickConcept } from "../../src/server/data/mine-concepts";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync,
  writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { marketingStanding } from "@payroll/engine/marketing";
import { fileRecords } from "../../src/server/social-test-kit";
import { loadFixture } from
  "../../../../packages/contract/tests/marketing-fixture";
import { CLIENT, jobWorld } from "../../tests/job-world";
import { payByEvent } from "../../tests/pay-by-event";
import { chosenRows, dayRecords, today } from "../figures-data";

const ART = process.env["SHOWCASE_ART"];
const DAY = 86_400_000;

type World = { business: string; month: { art: string;
  kind: "post" | "reel"; platform: string; day: number; time: string;
  waits?: boolean }[] };
const WORLD: World = { business: "Sample Client", month: [
  { art: "one", kind: "post", platform: "instagram", day: 3,
    time: "18:30" },
  { art: "two", kind: "post", platform: "facebook", day: 9,
    time: "12:00" },
  { art: "reel", kind: "reel", platform: "instagram", day: 12,
    time: "20:00" },
  { art: "three", kind: "post", platform: "instagram", day: 16,
    time: "18:00", waits: true },
] };

const SIZE = { page: [1280, 720], post: [1080, 1350],
  reel: [1080, 1920] } as const;
const PLACES = mkdtempSync(path.join(tmpdir(), "places-"));

/** An empty picture place in the crop it will have: one flat grey. */
async function place(kind: keyof typeof SIZE): Promise<string> {
  const [w, h] = SIZE[kind];
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#8a8f98";
  ctx.fillRect(0, 0, w, h);
  const file = path.join(PLACES, `${kind}.jpg`);
  writeFileSync(file, await canvas.encode("jpeg", 90));
  return file;
}

type Ground = Awaited<ReturnType<typeof jobWorld>>;

async function page(g: Ground, w: World) {
  await payByEvent(g.w, CLIENT, g.orderId);
  const put = await g.kit.ports.files.put(CLIENT, { purpose: "preview",
    bytes: readFileSync(await place("page")), extension: "jpg" });
  if (!put.ok) throw new Error(put.message);
  const base = loadFixture("concept-preview")["envelope"] as object;
  const r = await g.kit.ports.store.create(CLIENT, "document", {
    client: CLIENT, jobNumber: g.job, envelope: { ...base,
      client: CLIENT, version: 40, status: "signed-off" },
    body: { fingerprint: "3f9a1c07d2b84e55", costUsd: 0, previews: [
      { concept: "idea-1", headline: `${w.business} | ${w.business}`,
        image: put.ref, prompt: "p", verdict: "v", outcome: "passed",
        reasons: [], rounds: 1, costUsd: 0 }] } } as never);
  if (!r.ok) throw new Error(r.message);
}

/** The website of the example is picked and approved: its real state,
 * so the release rule lets it show clean. The posts still wait. */
async function approved(g: Ground, start: number) {
  const at = new Date(start + 20 * DAY).toISOString();
  const pick = await pickConcept(g.owner, CLIENT, g.orderId,
    { concept: "idea-1", comments: "" });
  if (!pick.ok) throw new Error(pick.message);
  const held = await g.kit.ports.store.get(CLIENT, "concept-pick", g.job);
  if (!held.ok) throw new Error(held.message);
  const dated = await g.kit.ports.store.replace(CLIENT, "concept-pick",
    { ...held.record, at, firstAt: at }, held.version);
  if (!dated.ok) throw new Error(dated.message);
  const ok = await g.kit.ports.store.create(CLIENT, "job-approval", {
    client: CLIENT, jobNumber: g.job, version: 1, at,
    approvedBy: { name: "Noor Owner", role: "client-owner" },
    proof: "the approve button on the job page" });
  if (!ok.ok) throw new Error(ok.message);
}

async function social(folder: string, w: World, start: number) {
  const pieces = path.join(folder, "pieces", CLIENT, "social");
  mkdirSync(pieces, { recursive: true });
  const at = new Date().toISOString();
  const rows = await Promise.all(w.month.map(async (x, i) => {
    const file = `${x.art}.jpg`;
    copyFileSync(await place(x.kind), path.join(pieces, file));
    // a film of the piece, where one was filed beside its still
    const film = ART ? path.join(ART, `${x.art}.mp4`) : "";
    const files = existsSync(film) ? [file, `${x.art}.mp4`] : [file];
    if (files.length > 1) {
      copyFileSync(film, path.join(pieces, `${x.art}.mp4`));
    }
    const day = new Date(start + x.day * DAY).toISOString().slice(0, 10);
    return { id: `p${i + 1}`, kind: x.kind, platform: x.platform, day,
      time: x.time, caption: { en: `Sample post ${i + 1}` }, files,
      standIn: false, status: x.waits ? "waiting" : "approved",
      shownAt: at, stage: "final", reminded: false, revised: 0,
      ...(x.waits ? {} : { approvedBy: "client", approvedAt: at }) };
  }));
  const records = fileRecords(path.join(folder, "service"));
  // the month is paid for: what the client approved shows clean
  await records.put("social-facts", `${CLIENT}/social`, { paid: true });
  await records.put("social-order",
    `${CLIENT}/social`, { step: "review", since: at, pieces: rows });
}

async function figures(g: Ground) {
  const t = today();
  const startsOn = new Date(Date.parse(`${t}T00:00:00Z`) - 29 * DAY)
    .toISOString().slice(0, 10);
  const rows = chosenRows();
  const put = async (c: string, r: object) => {
    const x = await (g.kit.ports.store as never as { create(a: string,
      b: string, c: object): Promise<{ ok: boolean; message?: string }> })
      .create(CLIENT, c, { ...r, client: CLIENT });
    if (!x.ok) throw new Error(`${c}: ${x.message}`);
  };
  await put("targets", { period: `${startsOn}-30d`, version: 1, startsOn,
    chosen: "standard", computedAt: `${t}T05:00:00Z`,
    tiers: [{ tier: "standard", rows, noBasisYet: [] }] });
  const days = dayRecords(t).map((d) => ({ ...d, client: CLIENT }));
  for (const d of days) await put("daily-reading", d);
  for (const r of rows) {
    const s = marketingStanding(r as never, startsOn, t, days as never);
    await put("standing", { platform: r.platform, measure: r.measure,
      day: t, standing: s.standing, actual: s.actual,
      pathLow: s.pathLow, pathHigh: s.pathHigh, reason: s.reason });
  }
}

const w = WORLD;
const g = await jobWorld({ business: w.business, owner: "Noor Saeed" });
const folder = process.env["MARKETING_RUN_FOLDER"] as string;
const now = new Date();
const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0);
await page(g, w);
await approved(g, start);
await social(folder, w, start);
await figures(g);
await g.kit.close();
console.log(`FOLDER ${folder}`);
process.exit(0);
