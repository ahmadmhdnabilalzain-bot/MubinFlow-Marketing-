// The ads preflight: before spend, blind readers rank the ads. Ranking
// is advice, never a promise; the reader is the reader panel's own
// `blindCheck`, answered by a recorded stand-in session (4sm).
import { yesSigner } from "./ads-sign-kit";
import { describe, expect, it } from "vitest";
import type { Ask } from "../../reader-panel/src/ask";
import { blindCheck } from "../../reader-panel/src/blind";
import {
  adviceFor, adviceWords, CRITERIA, GATE, preflight, preflightMaker,
  type PanelRead,
} from "../src/ads-preflight";
import { adsPreviewOver, type CreativeMaker }
  from "../src/ads-preview";
import type { AdsCreative, AdsPlan } from "../src/ads-ports";
import { queuedMessages } from "../src/client-messages";
import { C, FORM, ORDER, own, rig, START } from "./ads-kit";
import { pointedRead }
  from "../../../tools/lib/points-testkit.mjs";

type ModelSession = Ask["session"];
const limits = { maxTurns: 2, maxSeconds: 5, maxCostMicros: 1000 };
const end = { reason: "finished" as const, turns: 1, costMicros: 10,
  usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };

const mk = (id: string, en: string, ar: string,
  platform: AdsCreative["platform"] = "meta"): AdsCreative =>
  ({ id, platform, text: { en, ar } });
const A = mk("a", "Fresh khubz from our Dubai oven. Order on WhatsApp today.",
  "خبز طازج من فرننا في دبي. اطلبوا عبر واتساب اليوم.");
const B = mk("b", "The best bakery in the UAE, guaranteed.",
  "أفضل مخبز في الإمارات، مضمون.");
const D = mk("d", "Fresh bread in Dubai.", "خبز طازج في دبي.");

/** The recorded stand-in: answers by the ad's wording and the question. */
const key = (q: string) => [...CRITERIA, GATE].find((k) =>
  q.startsWith(k.question))?.key;
const SCRIPT: Record<string, Record<string, "clear" | "stop">> = {
  "Fresh khubz": { clear: "clear", fit: "clear", short: "clear",
    claims: "clear" },
  "The best bakery": { clear: "clear", fit: "clear", short: "clear",
    claims: "stop" },
  "Fresh bread in": { clear: "stop", fit: "clear", short: "clear",
    claims: "clear" },
};
function recorded(script = SCRIPT): ModelSession & { calls: number } {
  const s = { calls: 0, run: async (r: Parameters<
    ModelSession["run"]>[0]) => {
    s.calls++;
    const row = Object.entries(script).find(([k]) => r.first.includes(k));
    // the manager's question on a talk that went up is no criterion
    const asked = key(r.first);
    // and the reader of a ruling says it has it and accepts it
    const verdict = /(have|accept) the ruling/.test(r.first)
      ? "clear"
      : asked ? row?.[1][asked] ?? "unsure" : "stop";
    // a ruling is its own words, never the objection said back
    const why = /as last written/.test(r.first)
      ? "recorded: the ad as it stands" : "recorded";
    await r.dispatch("submit_check", { verdict, why });
    return end;
  } };
  return s;
}
const readWith = (s: ModelSession): PanelRead => pointedRead((q) =>
  blindCheck({ client: "demo", session: s, model: "stand-in", limits },
    q));

describe("the ads are ranked by the reader panel before spend", () => {
  it("puts the best first, ties in the maker's order, held last",
    async () => {
      const s = recorded();
      const a = await preflight(readWith(s), [D, B, A], "p1", START);
      expect(a.creatives.map((c) => [c.id, c.score, c.place, c.held]))
        .toEqual([["a", 3, 1, false], ["d", 2, 2, false],
          ["b", 3, null, true]]);
      expect(s.calls).toBe(12);
      expect(a.kind).toBe("advice");
    });
  it("ranks each platform on its own", async () => {
    const T = mk("t", D.text.en, D.text.ar, "tiktok");
    const a = await preflight(readWith(recorded()), [D, T, A], "p1",
      START);
    const place = (id: string) => a.creatives.find((c) => c.id === id)!
      .place;
    expect([place("a"), place("d"), place("t")]).toEqual([1, 2, null]);
  });
  it("counts an unsure, stopped or failed reader as no", async () => {
    const a = await preflight(readWith(recorded({})), [A, D], "p1", START);
    expect(a.creatives.every((c) => c.score === 0 && c.held)).toBe(true);
    const dead: ModelSession = { run: async () => end };
    const b = await preflight(readWith(dead), [A, D], "p1", START);
    expect(b.creatives.every((c) => c.held && c.place === null)).toBe(true);
    expect(b.creatives[0]!.readings.every((r) => !r.clear)).toBe(true);
  });
  it("leaves a lone ad unranked but still reads its claims", async () => {
    const a = await preflight(readWith(recorded()), [A], "p1", START);
    expect(a.creatives[0]).toMatchObject({ place: null, held: false,
      score: 3 });
    const b = await preflight(readWith(recorded()), [B], "p1", START);
    expect(b.creatives[0]!.held).toBe(true);
  });
  it("asks four blind questions an ad and shows each only the ad",
    async () => {
      const seen: string[] = [];
      const s: ModelSession = { run: async (r) => {
        seen.push(r.system + r.first);
        await r.dispatch("submit_check", { verdict: "clear", why: "x" });
        return end;
      } };
      await preflight(readWith(s), [A], "p1", START);
      expect(seen).toHaveLength(4);
      for (const t of seen) {
        expect(t).toContain("Fresh khubz");
        expect(t).not.toMatch(/AED|price|rank|other ad/i);
      }
    });
});

describe("the result is advice, not a promise of results", () => {
  it("says so in both languages and never predicts a figure", async () => {
    const a = await preflight(readWith(recorded()), [A, D, B], "p1",
      START);
    const w = adviceWords(a);
    expect(w.en).toContain("advice, not a promise of results");
    expect(w.ar).toContain("نصيحة وليست وعدًا بنتائج");
    expect(w.en).toContain("best first");
    expect(w.en).toContain("makes a claim we would not run");
    for (const t of [w.en, w.ar]) {
      expect(t).not.toMatch(/AED|درهم|fee|price|guarantee|will (rise|grow)/i);
      expect(t).not.toMatch(/\d/);
    }
    expect(JSON.stringify(a)).not.toMatch(/AED|price|fee/i);
  });
  it("is silent about ranking when nothing was compared", async () => {
    const a = await preflight(readWith(recorded()), [A], "p1", START);
    expect(adviceWords(a).en).not.toContain("best first");
  });
});

const PLAN: AdsPlan = { id: `${ORDER}-plan1`, monthlyAed: 3001,
  totalAed: 3000, startDate: "2026-12-02", platforms: [
    { platform: "meta", adAccountId: "meta-1", dailyAed: 50, days: 30,
      totalAed: 1500 }] };

function door(o: Parameters<typeof rig>[0] = {}) {
  const r = rig(o);
  const s = recorded();
  let made = 0;
  // told the reader's point, the writer mends B and leaves D as it was
  const inner: CreativeMaker = async (_c, _o, _p, change) => {
    if (!change) made++;
    return change?.old.id === "b" ? [{ ...A, id: "b" }] : [D, B, A];
  };
  const preview = adsPreviewOver(r.e as never, preflightMaker(
    r.e as never, inner, readWith(s), yesSigner, async () => undefined,
    () => START), () => START);
  return { r, s, preview, made: () => made };
}

describe("the door the order's preview step calls", () => {
  it("shows the client the ads best first, with the advice", async () => {
    const d = door();
    const shown = await d.preview.show(C, ORDER, PLAN);
    // b was mended and passed; d went up and was ruled held
    expect(shown.creatives.map((c) => c.id)).toEqual(["b", "a", "d"]);
    const mail = (await queuedMessages(d.r.records, C)).map((m) => m.key);
    expect(mail.sort()).toEqual([`ads-preview/${ORDER}/${PLAN.id}/advice`,
      `ads-preview/${ORDER}/${PLAN.id}/shown`]);
    const kept = await adviceFor(d.r.e as never, C, ORDER, PLAN.id);
    expect(kept!.creatives.map((c) => c.id)).toEqual(["b", "a", "d"]);
  });
  it("reads once for a plan: shown twice is one reading, one mail",
    async () => {
      const d = door();
      await d.preview.show(C, ORDER, PLAN);
      const calls = d.s.calls;
      await d.preview.show(C, ORDER, PLAN);
      expect(d.made()).toBe(1);
      expect(d.s.calls).toBe(calls);
      expect(await queuedMessages(d.r.records, C)).toHaveLength(2);
    });
  it("runs through the order step: ranked before the client acts",
    async () => {
      // The maker's ads are all for meta, so the order is meta only: the
      // order step refuses a plan with a platform that has no ads.
      const d = door({ form: { ...FORM, platforms: [FORM.platforms[0]!] } });
      d.r.ports.preview = d.preview;
      await d.r.pay();
      d.r.st.linked = [own("meta")];
      await d.r.tick(START);
      const run = await d.r.records.get<{ creatives: Record<string,
        { status: string }> }>("ads-order", `${C}/${ORDER}`);
      expect(Object.keys(run!.creatives)).toEqual(["b", "a", "d"]);
      expect(Object.values(run!.creatives).map((c) => c.status))
        .toEqual(["shown", "shown", "shown"]);
      const spent = d.r.log.filter((l) => l.startsWith("start:"));
      expect(spent).toEqual([]);
    });
});
