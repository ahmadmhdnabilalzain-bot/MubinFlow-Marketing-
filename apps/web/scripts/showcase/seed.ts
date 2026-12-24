// Builds one example client's world as real records in a run folder:
// a paid website order with its page idea, a social order whose posts
// and films were shown, and a month of read figures. Nothing is called
// and nothing is bought. Prints the folder.
//   npx tsx scripts/showcase/seed.ts <world-id>
import { copyFileSync, existsSync, mkdirSync, readFileSync } from
  "node:fs";
import path from "node:path";
import { marketingStanding } from "@payroll/engine/marketing";
import { fileRecords } from "../../src/server/social-test-kit";
import { loadFixture } from
  "../../../../packages/contract/tests/marketing-fixture";
import { CLIENT, jobWorld } from "../../tests/job-world";
import { payByEvent } from "../../tests/pay-by-event";
import { chosenRows, dayRecords, today } from "../figures-data";
import { WORLDS, type World } from "./worlds";

const ART = process.env["SHOWCASE_ART"]
  ?? path.join(import.meta.dirname, "art");
const PLATES = path.join(import.meta.dirname, "plates");
const DAY = 86_400_000;

/** The made picture, or a plain plate in the crop it will have. */
function artOf(name: string, kind: string): string {
  const own = path.join(ART, `${name}.jpg`);
  if (existsSync(own)) return own;
  console.error(`plate for ${name}`);
  const crop = kind === "page" ? "page"
    : kind === "reel" || kind === "story" ? "film" : "post";
  return path.join(PLATES, `${crop}.jpg`);
}

type Ground = Awaited<ReturnType<typeof jobWorld>>;

async function page(g: Ground, w: World) {
  await payByEvent(g.w, CLIENT, g.orderId);
  const put = await g.kit.ports.files.put(CLIENT, { purpose: "preview",
    bytes: readFileSync(artOf(w.page, "page")), extension: "jpg" });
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

async function social(folder: string, w: World, start: number) {
  const pieces = path.join(folder, "pieces", CLIENT, "social");
  mkdirSync(pieces, { recursive: true });
  const at = new Date().toISOString();
  const rows = w.month.map((x, i) => {
    const file = `${x.art}.jpg`;
    copyFileSync(artOf(x.art, x.kind), path.join(pieces, file));
    // a film of the piece, where one was filed beside its still
    const film = path.join(ART, `${x.art}.mp4`);
    const files = existsSync(film) ? [file, `${x.art}.mp4`] : [file];
    if (files.length > 1) {
      copyFileSync(film, path.join(pieces, `${x.art}.mp4`));
    }
    const day = new Date(start + x.day * DAY).toISOString().slice(0, 10);
    return { id: `p${i + 1}`, kind: x.kind, platform: x.platform, day,
      time: x.time, caption: { en: x.caption }, files,
      standIn: false, status: x.waits ? "waiting" : "approved",
      shownAt: at, stage: "final", reminded: false, revised: 0,
      ...(x.waits ? {} : { approvedBy: "client", approvedAt: at }) };
  });
  await fileRecords(path.join(folder, "service")).put("social-order",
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

const w = WORLDS.find((x) => x.id === process.argv[2]);
if (!w) throw new Error("usage: seed.ts <world-id>");
const g = await jobWorld({ business: w.business });
const folder = process.env["MARKETING_RUN_FOLDER"] as string;
const now = new Date();
const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0);
await page(g, w);
await social(folder, w, start);
await figures(g);
await g.kit.close();
console.log(`FOLDER ${folder}`);
process.exit(0);
