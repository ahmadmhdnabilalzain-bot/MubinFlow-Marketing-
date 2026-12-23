import { expect, it } from "vitest";
import { writeFileSync } from "node:fs";
// Free dry run of results teaching the agents through the host's own
// clock jobs (LEDGER 4wl, 4vc): the real host-prod runner steps over a
// local in-memory database, recorded ad doors, three INVENTED fixture
// clients. No model, no paid call, no real order. Filed with:
//   RESULT_LESSONS_OUT=docs/verification/result-lessons-clock.txt \
//     npx vitest run tests/result-lessons-dry-run.test.ts
import { runnerSteps, runnerTick } from "../src";
import { jobsEnv } from "../src/runner-steps";
import { pgRecords } from "../src/kv";
import { freshDb, hand, host } from "./kit";
import {
  CANDIDATES, decideLesson, lessonStoreOf, LESSONS,
} from "../../worker-service/src/result-lessons-job";
import { openAdsOrder } from "../../worker-service/src/ads-order";
import { clientHistory, MEMORY } from
  "../../worker-service/src/client-memory";
import { ORDER, rig } from "../../worker-service/tests/ads-kit";
import { addPiece, attachResults } from "../../../tools/lib/client-record.mjs";

const out: string[] = [];
const say = (s = "") => { out.push(s); };
const DAY2 = Date.UTC(2027, 0, 2, 5);
const CLIENTS = ["fixture-dates-one", "fixture-dates-two",
  "fixture-dates-three"];
let n = 0;

function record(reel: number, carousel: number) {
  let r: unknown = { version: 1, pieces: [] };
  for (const [format, ctr] of [["reel-15s", reel],
    ["carousel-5", carousel]] as const) {
    for (let i = 0; i < 6; i += 1) {
      const id = `fx${++n}`;
      r = addPiece(r as never, { id, date: "2026-12-08", channel: "meta",
        format, idea: `fixture idea ${id}`, hook: `fixture hook ${id}` });
      r = attachResults(r as never, id, { period: "2026-12",
        impressions: 5000, metrics: { ctr } });
    }
  }
  return r;
}

it("the dry run through the host clock", async () => {
  const db = await freshDb(), clock = hand(DAY2);
  const h = await host(db, { now: clock });
  const at = new Date(DAY2).toISOString();
  const ads = rig();
  ads.ports.run = { spend: async () => ({ spentAed: 0, results: 0 }),
    pause: async () => {}, totals: async () => ({ spendAed: 1400, reach: 4200,
      clicks: 210, results: 12 }) } as never;
  const wiring = { jobs: { adsOrders: ads.ports } };
  const env = jobsEnv(h, wiring, "t");
  const recs = pgRecords(db, h.time.iso);
  say("RESULT LESSONS THROUGH THE HOST CLOCK: FIXTURE (invented, not clients)");
  say("Real host-prod runner steps over a local database; recorded ad doors;");
  say("no model, no paid call, no real order. Period 2026-12, ads, meta.");
  for (const c of CLIENTS) {
    await h.ports.store.create(c, "client-file", { client: c, number:
      `C-${c.length}`, strict: false, createdAt: at });
    await h.ports.store.create(c, "profile", { client: c, names: { en: "F",
      ar: "ت" }, sector: "Dates and sweets", regulated: { verdict:
      "not-regulated", value: false, source: "licence-activity",
      tableVersion: 1, sectors: [], decidedAt: "2026-12-06T09:00:00Z" },
    languages: ["en", "ar"], links: [{ kind: "website",
      url: "https://fixture.example" }], cameBy: "proposal",
    sample: true } as never);
    await openAdsOrder(env, { client: c, order: ORDER, at,
      event: { id: "evt-1" } });
    await recs.put("ads-order", `${c}/${ORDER}`, { step: "running",
      since: at, linked: [], asked: [], creatives: {}, reminded: [],
      seenActs: [], failures: {}, held: {}, baseline: null,
      plan: { id: "p", monthlyAed: 3001, totalAed: 3000,
        startDate: "2026-12-02", platforms: [{ platform: "meta",
          adAccountId: "a", dailyAed: 50, days: 30, totalAed: 1500 }] },
      money: { plan: "p", totalAed: 3000, by: "S", at,
        how: "client-signed-in" }, built: {}, launched: { meta: { at } } });
    await recs.put(MEMORY, c, record(0.024 + CLIENTS.indexOf(c) * 0.002,
      0.012));
  }
  const steps = runnerSteps(h, wiring);
  say();
  say(`== TICK 1 (${h.time.iso()}): the runner's steps ==`);
  const t1 = await runnerTick(h, steps, "r");
  expect(t1.some((s) => s.ran)).toBe(true);
  for (const c of CLIENTS) {
    expect((await lessonStoreOf(recs, c)).list(c).length,
      `${c} got no proposed lesson`).toBeGreaterThan(0);
  }
  say(t1.map((s) => `${s.step}:${s.ran ? "ran" : "skipped"}`).join(" "));
  for (const c of CLIENTS) {
    const s = await lessonStoreOf(recs, c);
    say(`${c}: ${s.list(c).length} lesson(s) proposed at the month report`);
    for (const l of s.list(c)) {
      say(`  [${l.status}] ${l.rule}  (${l.roles.join(" + ")} on ${
        l.artifacts[0]})`);
      say(`     figures as quoted evidence: ${l.quotes?.[0]}`);
    }
  }
  say();
  say("== THE ACCOUNT MANAGER DECIDES (the lesson_decide rules) ==");
  const bad = await decideLesson(env, CLIENTS[0]!, (await lessonStoreOf(recs,
    CLIENTS[0]!)).list(CLIENTS[0]!)[0]!.id, "approve", "ppc-specialist",
  at, "x");
  say(`ppc-specialist (the maker) tries: ${JSON.stringify(bad)}`);
  expect(bad.ok, "the maker approved their own lesson").toBe(false);
  for (const c of CLIENTS) {
    for (const l of (await lessonStoreOf(recs, c)).list(c)) {
      await decideLesson(env, c, l.id, "approve", "account-manager", at,
        "the figures hold over enough posts");
    }
  }
  say("account-manager approved every proposal of the three clients");
  say();
  say("== THE NEXT ORDER'S HISTORY (read by the maker and the reviewer) ==");
  const hist = await clientHistory(recs, CLIENTS[0]!, "2027-02-01");
  say(hist.split("\n").filter((l) => l.startsWith("Lessons")).join("\n"));
  say();
  clock.add(7 * 3_600_000);
  say(`== TICK 2 (${h.time.iso()}): the monthly export step ==`);
  const t2 = await runnerTick(h, steps, "r");
  say(t2.map((s) => `${s.step}:${s.ran ? "ran" : "skipped"}`).join(" "));
  const got = await recs.get<unknown>(CANDIDATES, "2027-01");
  expect(got, "no agency candidates were exported").toBeDefined();
  expect(JSON.stringify(got)).not.toContain("fixture-dates");
  say("agency candidates for the lead (no client data):");
  say(JSON.stringify(got, null, 1));
  say();
  say(`lessons kept for fixture-dates-one: ${(await recs.list(LESSONS,
    "fixture-dates-one/")).length}`);
  say("nothing was written to any pack; only `pool.mjs ingest` can.");
  await h.close();
  if (process.env["RESULT_LESSONS_OUT"]) {
    writeFileSync(process.env["RESULT_LESSONS_OUT"], `${out.join("\n")}\n`);
  }
}, 120_000);
