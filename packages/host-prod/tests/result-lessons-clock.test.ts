// Results teach the agents through the host's own clock (LEDGER 4wl,
// 4vc): the runner's jobs step runs the ads month report of three
// invented clients, each report proposes lessons from the client's
// results, the account manager decides them, and the runner's monthly
// step then writes the agency candidates for the lead, with no client
// data. Free: the real host over a local database, recorded ad doors.
import { describe, expect, it } from "vitest";
import { runnerSteps, runnerTick, type RunnerWiring } from "../src";
import { jobsEnv } from "../src/runner-steps";
import { pgRecords } from "../src/kv";
import {
  CANDIDATES, decideLesson, LESSONS, lessonStoreOf,
} from "../../worker-service/src/result-lessons-job";
import { openAdsOrder } from "../../worker-service/src/ads-order";
import { MEMORY } from "../../worker-service/src/client-memory";
import { ORDER, rig } from "../../worker-service/tests/ads-kit";
import {
  addPiece, attachResults,
} from "../../../tools/lib/client-record.mjs";
import { freshDb, hand, host } from "./kit";

const DAY2 = Date.UTC(2027, 0, 2, 5);
const CLIENTS = ["fx-dates-one", "fx-dates-two", "fx-dates-three"];
const PROFILE = (client: string) => ({ client, names: { en: "Fixture",
  ar: "تجريبي" }, sector: "Dates and sweets", regulated: { verdict:
  "not-regulated", value: false, source: "licence-activity",
  tableVersion: 1, sectors: [], decidedAt: "2026-12-06T09:00:00Z" },
languages: ["en", "ar"], links: [{ kind: "website",
  url: "https://fixture.example" }], cameBy: "proposal", sample: true });

let n = 0;
function record() {
  let r: unknown = { version: 1, pieces: [] };
  for (const [format, count, ctr] of [["reel-15s", 6, 0.024],
    ["carousel-5", 6, 0.012]] as const) {
    for (let i = 0; i < count; i += 1) {
      const id = `fx${++n}`;
      r = addPiece(r as never, { id, date: "2026-12-08", channel: "meta",
        format, idea: `fixture idea ${id}`, hook: `fixture hook ${id}` });
      r = attachResults(r as never, id, { period: "2026-12",
        impressions: 5000, metrics: { ctr } });
    }
  }
  return r;
}

async function world() {
  const db = await freshDb(), clock = hand(DAY2);
  const h = await host(db, { now: clock });
  const at = new Date(DAY2).toISOString();
  const ads = rig();
  ads.ports.run = { spend: async () => ({ spentAed: 0, results: 0 }),
    pause: async () => {}, totals: async () => ({ spendAed: 1400,
      reach: 4200, clicks: 210, results: 12 }) } as never;
  const wiring: RunnerWiring = { jobs: { adsOrders: ads.ports } };
  const env = jobsEnv(h, wiring, "t");
  const recs = pgRecords(db, h.time.iso);
  for (const c of CLIENTS) {
    await h.ports.store.create(c, "client-file", { client: c,
      number: `C-${c.length}`, strict: false, createdAt: at });
    await h.ports.store.create(c, "profile", PROFILE(c) as never);
    await openAdsOrder(env, { client: c, order: ORDER, at,
      event: { id: "evt-1" } });
    await recs.put("ads-order", `${c}/${ORDER}`, { step: "running",
      since: at, linked: [], asked: [], creatives: {}, reminded: [],
      seenActs: [], failures: {}, held: {}, baseline: null,
      plan: { id: "p", monthlyAed: 3001, totalAed: 3000,
        startDate: "2026-12-02", platforms: [{ platform: "meta",
          adAccountId: "a", dailyAed: 50, days: 30, totalAed: 1500 }] },
      money: { plan: "p", totalAed: 3000, by: "S", at,
        how: "client-signed-in" }, built: {},
      launched: { meta: { at } } });
    await recs.put(MEMORY, c, record());
  }
  return { db, clock, h, env, recs, wiring };
}

describe("the runner's clock jobs teach from results", () => {
  it("proposes at each month report, decides, then lists the trait",
    async () => {
      const w = await world();
      const steps = runnerSteps(w.h, w.wiring);
      const first = await runnerTick(w.h, steps, "r");
      expect(first.find((s) => s.step === "jobs")?.ran).toBe(true);
      for (const c of CLIENTS) {
        const s = await lessonStoreOf(w.recs, c);
        expect(s.list(c).map((l) => l.rule).sort()).toEqual([
          "Do not use the carousel-5 format on meta.",
          "Do use the reel-15s format on meta."]);
        for (const l of s.list(c)) {
          expect(await decideLesson(w.env, c, l.id, "approve",
            "account-manager", w.h.time.iso(), "the figures hold"))
            .toEqual({ ok: true });
        }
      }
      w.clock.add(7 * 3_600_000);
      const next = await runnerTick(w.h, steps, "r");
      expect(next.find((s) => s.step === "lessons-export")?.ran)
        .toBe(true);
      const got = await w.recs.get<{ candidates: { trait: string;
        clients: number; sector: string }[] }>(CANDIDATES, "2027-01");
      expect(got!.candidates.map((x) => `${x.sector}/${x.trait}/${
        x.clients}`)).toEqual(["dates-and-sweets/format:carousel-5/3",
        "dates-and-sweets/format:reel-15s/3"]);
      const text = JSON.stringify(got);
      for (const c of CLIENTS) expect(text).not.toContain(c);
      expect((await w.recs.list(LESSONS, "fx-dates-one/")).length).toBe(2);
      await w.h.close();
    }, 60_000);
});
