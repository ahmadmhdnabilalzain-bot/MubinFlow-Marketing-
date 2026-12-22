// Fictional demo data for the marketing screens: a made-up tea house with
// a website job (concept previews, a build) and a month of social
// posts. No model, payment or network call. Test helpers of apps/web.
import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import {
  confirmSocialBrief, fileRecords, markSocialPaid, openSocialOrder,
} from "../../apps/web/src/server/social-test-kit";
import { paymentRecord } from
  "../../packages/signup/src";
import { loadFixture } from
  "../../packages/contract/tests/marketing-fixture";
import { CLIENT, jobWorld } from "../../apps/web/tests/job-world";
import { payByEvent } from "../../apps/web/tests/pay-by-event";
import { seedBuild } from "../../apps/web/tests/job-stage-view";
import { figures } from "./figures-data";
import { MONTH } from "./month-data";
import { picture } from "./pictures";

export const ORDER = "january";
type World = Awaited<ReturnType<typeof jobWorld>>;

async function previews(w: World, shots: Buffer[]) {
  const f = loadFixture("concept-preview");
  const rows = [];
  const heads = [
    "Tea, without the hurry | شاي على مهل",
    "One cup, poured slowly | فنجان يُسكب بهدوء",
    "Sit down to a full pot | اجلسوا إلى إبريق كامل",
    "This season's leaves | أوراق هذا الموسم",
    "An evening at the table | مساء حول الطاولة"];
  for (const [i, bytes] of shots.entries()) {
    const put = await w.kit.ports.files.put(CLIENT,
      { purpose: "preview", bytes, extension: "png" });
    if (!put.ok) throw new Error(put.message);
    rows.push({ concept: `idea-${i + 1}`, headline: heads[i],
      image: put.ref, prompt: "demo", verdict: "demo",
      outcome: "passed", reasons: [], rounds: 1, costUsd: 0 });
  }
  const r = await w.kit.ports.store.create(CLIENT, "document", {
    client: CLIENT, jobNumber: w.job,
    envelope: { ...f["envelope"] as object, client: CLIENT, version: 40,
      status: "signed-off" },
    body: { fingerprint: "3f9a1c07d2b84e55", costUsd: 0,
      previews: rows } } as never);
  if (!r.ok) throw new Error(r.message);
}

async function month(folder: string) {
  const rec = fileRecords(path.join(folder, "service"));
  await openSocialOrder(rec, { client: CLIENT, order: ORDER,
    business: "Majlis Tea House", count: MONTH.length, regulated: false });
  await confirmSocialBrief(rec, CLIENT, ORDER, { business:
    "Majlis Tea House", sector: "tea house", goals: "visits", tone: "calm",
  days: [] });
  const at = new Date().toISOString();
  await markSocialPaid(rec, CLIENT, ORDER, paymentRecord(ORDER,
    { id: "evt_demo", amountFils: 500000 }, at));
  const dir = path.join(folder, "pieces", CLIENT, ORDER);
  mkdirSync(dir, { recursive: true });
  const pieces = MONTH.map((m, i) => {
    const file = `p${i + 1}.jpg`;
    copyFileSync(picture(m.art), path.join(dir, file));
    return { id: `p${i + 1}`, kind: "post", platform: m.platform,
      day: m.day, time: m.time, publishAt: `${m.day}T${m.time}:00+04:00`,
      caption: { en: m.en, ar: m.ar }, hashtags: m.tags, files: [file],
      standIn: false, status: i < 10 ? "approved" : "waiting",
      ...(i < 10 ? { approvedBy: "client" } : {}), shownAt: at,
      stage: "first", reminded: false, revised: 0, check: "passed" };
  });
  const old = await rec.get<object>("social-order", `${CLIENT}/${ORDER}`);
  await rec.put("social-order", `${CLIENT}/${ORDER}`, { ...old,
    step: "review", since: at, made: true, firstDay: MONTH[0]!.day,
    pieces });
}

/** The website job and the month, on one run folder. */
export async function seed(shots: Buffer[]) {
  process.env["MARKETING_AUTH"] = "scripted";
  const w = await jobWorld();
  const folder = process.env["MARKETING_RUN_FOLDER"] as string;
  process.env["MARKETING_SERVICE_FOLDER"] = folder;
  await payByEvent(w.w, CLIENT, w.orderId);
  await previews(w, shots);
  await month(folder);
  await figures(w.kit);
  await seedBuild(w.kit, w.job,
    { url: "https://preview.majlis.example/" });
  // the server locks the folder: let it go before the app starts
  await w.kit.close();
  return { folder, job: w.job };
}
