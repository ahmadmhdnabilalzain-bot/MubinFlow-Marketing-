// Usage: tsx scripts/add-figures.ts <folder>
// See figures-data.ts for what it adds.
import { openPilot } from "@payroll/marketing-pilot";
import { marketingStanding } from "@payroll/engine/marketing";
import { marketingFixture } from "@payroll/marketing/marketing";
import { CLIENT, ROOT, scripted } from
  "../../../packages/pilot/tests/kit";
import {
  alarms, chosenRows, dayRecords, judgements, note, postRecords, rival,
  today,
} from "./figures-data";

async function main(folder: string) {
  const o = await openPilot({ folder, root: ROOT, session: scripted(),
    parallel: 4 });
  if (!o.ok) throw new Error(o.message);
  const { store } = o.pilot.ports;
  const put = async (c: string, r: unknown) => {
    const w = await (store as any).create(CLIENT, c, r);
    if (!w.ok) throw new Error(`${c}: ${w.message}`);
  };
  const t = today();
  const startsOn = new Date(Date.parse(`${t}T00:00:00Z`) - 29 * 86_400_000)
    .toISOString().slice(0, 10);
  const rows = chosenRows();
  await put("targets", { client: CLIENT, period: `${startsOn}-30d`,
    version: 1, startsOn, chosen: "standard", computedAt: `${t}T05:00:00Z`,
    tiers: [{ tier: "standard", rows, noBasisYet: [] }] });
  const days = dayRecords(t);
  for (const d of days) await put("daily-reading", d);
  for (const r of rows) {
    const s = marketingStanding(r as never, startsOn, t, days as never);
    await put("standing", { client: CLIENT, platform: r.platform,
      measure: r.measure, day: t, standing: s.standing, actual: s.actual,
      pathLow: s.pathLow, pathHigh: s.pathHigh, reason: s.reason });
  }
  for (let p = 1; p <= 12; p++) {
    await put("post", { ...marketingFixture("post"), id: id(p),
      client: CLIENT, platform: "instagram", state: "public",
      platformPostId: `ig${p}`, words: `Post ${p}: fresh bread at dawn` });
  }
  for (const r of postRecords(t)) await put("post-reading", r);
  for (const j of judgements()) await put("post-judgement", j);
  await put("learning-note", note(t));
  for (const a of alarms()) await put("alarm", a);
  await put("public-account", rival());
  await other(store);
  await o.pilot.close();
}

/** Another client's figures: the first client must never read them. */
async function other(store: any) {
  const c = "other-bakery";
  const t = today();
  const w = await store.create(c, "alarm", { client: c,
    kind: "week-behind", subject: "instagram/reach",
    raisedAt: `${t}T01:00:00.000Z`, answerBy: `${t}T23:00:00.000Z`,
    figures: "reach 10 against 99", owner: "account-manager",
    clientWords: "OTHERMARKER: this belongs to another client." });
  if (!w.ok) throw new Error(w.message);
  const s = await store.create(c, "standing", { client: c,
    platform: "instagram", measure: "reach", day: t, standing: "ahead",
    actual: 1, pathLow: 1, pathHigh: 2, reason: "OTHERMARKER" });
  if (!s.ok) throw new Error(s.message);
}

const id = (n: number) =>
  `00000000-0000-4000-8000-${(0xc00000 + n).toString(16).padStart(12, "0")}`;
main(process.argv[2] ?? "").catch((e) => { console.error(e);
  process.exit(1); });
