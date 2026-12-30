// Concept previews for a job, for tests and the live run: made-up
// pictures drawn by code (no words in them), filed as a passed
// concept-preview document (LEDGER 4qf, 4qg), plus one held concept.
import { createHash } from "node:crypto";
import { createCited, dropStandIn } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { createCanvas } from "@napi-rs/canvas";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import type { HostKit } from "../src/server/kit";
import { CLIENT } from "./job-world";

const HUES = [28, 160, 215, 285, 340];

/** A tall page-like picture: header bar, hero block, cards. */
export function pictureOf(i: number): Buffer {
  const h = HUES[i % HUES.length]!;
  const cv = createCanvas(1200, 900);
  const g = cv.getContext("2d");
  g.fillStyle = `hsl(${h} 40% 96%)`; g.fillRect(0, 0, 1200, 900);
  g.fillStyle = `hsl(${h} 55% 30%)`; g.fillRect(0, 0, 1200, 70);
  g.fillStyle = `hsl(${h} 60% 55%)`; g.fillRect(60, 120, 620, 380);
  g.fillStyle = `hsl(${h} 45% 82%)`; g.fillRect(720, 120, 420, 380);
  for (let c = 0; c < 3; c++) {
    g.fillStyle = `hsl(${(h + c * 25) % 360} 50% ${70 - c * 6}%)`;
    g.fillRect(60 + c * 372, 560, 340, 260);
  }
  g.fillStyle = `hsl(${h} 55% 20%)`; g.fillRect(80, 150, 300, 24);
  g.fillRect(80, 200, 220, 24);
  return cv.toBuffer("image/png");
}

/** The print the page shows for a seeded concept (`idea-N`). */
export const shownPrint = (concept: string) => createHash("sha256")
  .update(pictureOf(Number(concept.replace(/\D/g, "") || 1) - 1))
  .digest("hex");

const HEADS = ["Rooms that feel settled | غرف تشعر فيها بالسكينة",
  "A maker for each piece | صانع لكل قطعة",
  "Crafted, not assembled | صُنع بإتقان",
  "Home, in your own light | البيت بضوئك",
  "Built to be handed down | يُورَّث جيلًا بعد جيل"];

/** Files the previews of a job: five passed and one held. */
export async function seedPreviews(kit: HostKit, job: string,
  version = 40, ids: readonly string[] = []) {
  const f = loadFixture("concept-preview");
  const base = f["envelope"] as Record<string, unknown>;
  const rows: unknown[] = [];
  for (const [i, head] of HEADS.entries()) {
    const put = await kit.ports.files.put(CLIENT, { purpose: "preview",
      bytes: pictureOf(i), extension: "png" });
    if (!put.ok) throw new Error(put.message);
    rows.push({ concept: ids[i] ?? `idea-${i + 1}`, headline: head,
      image: put.ref, prompt: "p", verdict: "v", outcome: "passed",
      reasons: [], rounds: 1, costUsd: 0.2 });
  }
  rows.push({ concept: "idea-held", headline: "Held | محجوب",
    outcome: "held", reasons: ["Text too small on phone."], rounds: 3,
    costUsd: 0.3 });
  const doc = { client: CLIENT, jobNumber: job,
    envelope: { ...base, client: CLIENT, version, status: "signed-off" },
    body: { fingerprint: "3f9a1c07d2b84e55", costUsd: 1,
      previews: rows } };
  const r = await createCited(kit.ports.store, CLIENT,
    doc as never);
  if (!r.ok) throw new Error(r.message);
  // the sample pictures filed as an input would shortlist other ideas
  const rig = { client: CLIENT, ports: { store: kit.ports.store } };
  await dropStandIn(rig as never, "website-concept-pictures", 1);
}

/** Marks the order paid the way a test may: the record, as the
 * verified payment event leaves it (no screen or act can do this). */
export async function payOrder(kit: HostKit, order: string) {
  const s = kit.ports.store;
  const g = await s.get(CLIENT, "signup-order", order);
  if (!g.ok) throw new Error(g.message);
  const r = await s.replace(CLIENT, "signup-order", { ...g.record,
    state: "paid", paidAt: new Date().toISOString() }, g.version);
  if (!r.ok) throw new Error(r.message);
}

/** The signed-off concepts document of a job (a fictional roaster). */
export async function seedConceptDoc(kit: HostKit, job: string,
  version = 50) {
  const f = loadFixture("website-concept");
  const doc = { client: CLIENT, jobNumber: job, envelope: {
    ...(f["envelope"] as object), client: CLIENT, version,
    status: "signed-off" }, body: f["body"] };
  const r = await createCited(kit.ports.store, CLIENT,
    doc as never);
  if (!r.ok) throw new Error(r.message);
}
