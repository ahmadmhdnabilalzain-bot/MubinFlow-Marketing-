// LEDGER 4me: Arabic is served only with a passing record.
import { describe, expect, it } from "vitest";
import { marketingSetupGuide, MARKETING_GUIDES } from "../src/guide";
import {
  HOLDING_LINES, marketingGuideArabicLines,
} from "../src/guide-arabic";
import { marketingPlainProblems } from "../src/plain";
import type { GuideRecord } from "../src/guide-types";
import { passingRecords, recordFor } from "./arabic-kit";
import { marketingSiteCheck } from "../src/check";
import { dohLookup } from "../src/doh";
import type { Http } from "@payroll/marketing-site-deploy";
import { doh, dohAnswer, NOW, scripted } from "./kit";

const RECS: GuideRecord[] = [
  { type: "A", name: "@", value: "192.0.2.10", ttl: 14400 }];
const D = "client-site.ae";
const AR = /[\u0600-\u06FF]/;
const all = await passingRecords();
const without = (k: string) => Object.fromEntries(
  Object.entries(all).filter(([n]) => n !== k));
const ask = (arabicRecords: Record<string, unknown>, id = "godaddy") =>
  marketingSetupGuide(id, D, RECS, "ar", { arabicRecords });
const held = (r: ReturnType<typeof ask>) => {
  if (!r.ok) throw new Error(r.refusal);
  return r;
};

describe("a guide in Arabic needs a passing record", () => {
  it("serves Arabic with every record", () => {
    const r = held(ask(all));
    expect(r.lang).toBe("ar");
    expect(r.arabicHeld).toBeUndefined();
    expect(r.steps.every((s) => AR.test(s.text))).toBe(true);
  });
  it("serves English and no Arabic step when the guide has no record",
    () => {
      const r = held(ask(without("godaddy")));
      expect(r.lang).toBe("en");
      expect(r.steps.some((s) => AR.test(s.text))).toBe(false);
      expect(r.arabicHeld?.line).toBe(HOLDING_LINES.guide.ar);
      expect(r.html).toContain(HOLDING_LINES.guide.ar);
    });
  it("serves English with no Arabic at all when no record passes", () => {
    const r = held(ask({}));
    expect(r.lang).toBe("en");
    expect(r.arabicHeld?.line).toBeNull();
    expect(AR.test(r.html)).toBe(false);
  });
  it("does not serve Arabic when the shared texts have no record", () => {
    const r = held(ask(without("common")));
    expect(r.lang).toBe("en");
    expect(AR.test(r.html)).toBe(false);
  });
  it("does not serve a record made for another guide's text", () => {
    const r = held(ask({ ...all, godaddy: all["cloudflare"] }));
    expect(r.lang).toBe("en");
  });
  it("does not serve a record whose review failed or was held", async () => {
    const held1 = JSON.parse(JSON.stringify(all["godaddy"]));
    held1.verdict = "held";
    expect(held(ask({ ...all, godaddy: held1 })).lang).toBe("en");
    const failed = JSON.parse(JSON.stringify(all["godaddy"]));
    failed.rounds.at(-1).reviews[1].verdict = "faults";
    expect(held(ask({ ...all, godaddy: failed })).lang).toBe("en");
  });
  it("does not serve a record with both reviews from one model", () => {
    const one = JSON.parse(JSON.stringify(all["godaddy"]));
    one.rounds.at(-1).reviews[1].model = "sonnet-test";
    expect(held(ask({ ...all, godaddy: one })).lang).toBe("en");
  });
  it("leaves English alone, with or without records", () => {
    const r = marketingSetupGuide("godaddy", D, RECS, "en", {
      arabicRecords: {} });
    expect(r.ok && r.lang).toBe("en");
    expect(r.ok && r.arabicHeld).toBeUndefined();
  });
  it("names every Arabic text of every guide in its lines", () => {
    for (const g of MARKETING_GUIDES) {
      const ar = marketingGuideArabicLines(g).map((l) => l.ar).join("|");
      for (const s of g.steps) expect(ar).toContain(s.text.ar);
    }
  });
  it("makes a record only for the text it names", async () => {
    const g = MARKETING_GUIDES[0]!;
    const other = await recordFor("x", marketingGuideArabicLines(
      MARKETING_GUIDES[1]!));
    expect(held(ask({ ...all, [g.id]: other }, g.id)).lang).toBe("en");
  });
});

const empty = { status: 200, body: '{"Status":0}' };
const web = (s: number): Http => async () => ({ status: s, headers: {},
  body: new Uint8Array() });
const want = { domain: D, pointsAt: { type: "A" as const,
  content: "192.0.2.10" }, pages: [{ path: "/" }] };
async function check() {
  const extra = { [doh(D, "A")]: dohAnswer(1, "198.51.100.7") as never,
    [doh(D, "CNAME")]: empty };
  const lk = dohLookup(scripted({ domain: D, http: {} }, extra));
  return marketingSiteCheck(want, web(200), lk, NOW);
}

describe("the plain sentences in Arabic need a passing record", () => {
  it("serves Arabic with its record", async () => {
    const s = marketingPlainProblems(await check(), want, "ar", all);
    expect(s).toHaveLength(1);
    expect(s[0]).toContain("198.51.100.7");
    expect(s[0]).toMatch(AR);
  });
  it("serves English after the holding line without its record",
    async () => {
      const s = marketingPlainProblems(await check(), want, "ar",
        without("plain"));
      expect(s[0]).toBe(HOLDING_LINES.plain.ar);
      expect(s[1]).toMatch(/still points to 198.51.100.7/);
      expect(s.slice(1).some((x) => AR.test(x))).toBe(false);
    });
  it("serves English only when even the shared texts have no record",
    async () => {
      const s = marketingPlainProblems(await check(), want, "ar", {});
      expect(s.some((x) => AR.test(x))).toBe(false);
      expect(s[0]).toMatch(/still points to/);
    });
});
