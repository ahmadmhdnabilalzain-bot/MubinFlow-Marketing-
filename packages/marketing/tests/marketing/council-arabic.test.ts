// LEDGER 4mn in the council: a Gemini seat never sees Arabic script, in
// any round; Claude seats keep the full text; the code's own check that
// nothing quotes the old site still runs on the full Arabic copy.
import { describe, expect, it } from "vitest";
import type { MarketingCouncilInput } from "@payroll/contract";
import {
  marketingBuildCouncilCore, marketingRunCouncil,
} from "../../src/marketing";
import {
  hasArabic, NO_ARABIC_NOTE, withoutArabic,
} from "../../src/marketing/services/council-arabic";
import { FILES, input, member, resetJudge } from "./council-kit";

const AR = "نحن نصنع مواقع جميلة للشركات في الإمارات";
const AR_BRIEF = "هذا موجز العميل بالعربية";
const core = marketingBuildCouncilCore(FILES.map((f) => f.path.endsWith(
  "/anti-patterns.md") ? { ...f, text: `${f.text}\n${AR_BRIEF}\n` } : f),
{ sector: "software", stage: "concept" });
const withArabic = (over: Partial<MarketingCouncilInput> = {}):
  MarketingCouncilInput => ({ ...input, core, brief: `${input.brief}\n${AR}`,
  websiteStudy: `${AR}. The current site is one long page.`,
  statements: input.statements.map((s) => s.id === "S5" ? { ...s,
    text: `${s.text} ${AR_BRIEF}` } : s),
  screens: [...input.screens], ...over });

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
const BANS_TWO = (n: number) => n === 0 ? [[1, 2], [1, 3]] : [];
/** beta drafts the first refill, so the Gemini seat reviews it. */
const seats = (gemini = "gemini-3-pro") => [
  member("beta", { vendor: "anthropic", same: BANS_TWO }),
  member("alpha", { vendor: "google", model: gemini, same: BANS_TWO }),
  member("gamma", { vendor: "anthropic", same: BANS_TWO })];
const run = (m: ReturnType<typeof seats>, i = withArabic()) =>
  marketingRunCouncil(i, m, { rng: seeded(), judge: "alpha" });

describe("a Gemini seat is sent no Arabic script", () => {
  it("in every round, refill review and distinctness judge included",
    async () => {
      resetJudge();
      const m = seats();
      const r = await run(m);
      expect(r.status).toBe("accepted");
      const gem = m[1]!.calls;
      const phases = new Set(gem.map((c) => c.phase));
      for (const p of ["brainstorm", "draft", "review", "distinct",
        "bench"]) expect(phases.has(p as never)).toBe(true);
      expect(gem.some((c) => c.prompt.includes("Refill review"))).toBe(true);
      for (const c of gem) {
        expect(hasArabic(c.prompt)).toBe(false);
        expect(hasArabic(c.system)).toBe(false);
      }
    });
  it("says once that the Arabic is left out, the same in every round",
    async () => {
      resetJudge();
      const m = seats();
      await run(m);
      for (const c of m[1]!.calls) {
        expect(c.system.split(NO_ARABIC_NOTE)).toHaveLength(2);
      }
      const notes = m[1]!.calls.filter((c) => c.phase === "brainstorm"
        || c.phase === "draft").map((c) => c.system);
      expect(new Set(notes).size).toBe(1);
    });
  it("keeps the packet a byte-identical prefix across rounds", async () => {
    resetJudge();
    const m = seats();
    await run(m);
    const gem = m[1]!.calls;
    const one = gem.find((c) => c.phase === "brainstorm")!.prompt;
    const packet = one.slice(0, one.indexOf("Round 1, brainstorm"));
    expect(packet.length).toBeGreaterThan(500);
    const two = gem.find((c) => c.phase === "draft")!.prompt;
    expect(two.startsWith(packet)).toBe(true);
    const again = gem.filter((c) => c.phase === "draft");
    for (const c of again) expect(c.prompt.startsWith(packet)).toBe(true);
  });
  it("is not said when the input holds no Arabic", async () => {
    resetJudge();
    const m = seats();
    await run(m, { ...input });
    for (const c of m[1]!.calls) {
      expect(c.system).not.toContain(NO_ARABIC_NOTE);
    }
  });
  it("drops runs of Arabic and keeps the other words", () => {
    expect(withoutArabic(`Hello ${AR}. World ${AR_BRIEF}!`))
      .toBe("Hello . World !");
    expect(hasArabic(withoutArabic("ص ص\u200c\u0651 و"))).toBe(false);
  });
});

describe("Claude seats keep the full packet", () => {
  it("sends the Arabic to a Claude seat, with no note", async () => {
    resetJudge();
    const m = seats();
    await run(m);
    const claude = m[0]!.calls;
    expect(claude.some((c) => c.prompt.includes(AR))).toBe(true);
    expect(claude.some((c) => c.prompt.includes(AR_BRIEF))).toBe(true);
    for (const c of claude) {
      expect(c.system).not.toContain(NO_ARABIC_NOTE);
    }
    expect(m[2]!.calls.some((c) => c.prompt.includes(AR))).toBe(true);
  });
  it("treats a model that is not Gemini as Claude", async () => {
    resetJudge();
    const m = seats("claude-sonnet-5-5");
    await run(m);
    expect(m[1]!.calls.some((c) => hasArabic(c.prompt))).toBe(true);
  });
});

describe("the check against quoting the old site keeps the Arabic copy", () => {
  const rework = (over: Partial<MarketingCouncilInput> = {}) =>
    withArabic({ rework: { oldCopy: [AR] }, websiteStudy: undefined,
      ...over });
  it("refuses a statement that quotes an Arabic line of the old copy",
    async () => {
      resetJudge();
      const i = rework({ statements: input.statements.map((s) =>
        s.id === "S4" ? { ...s, text: `${AR}.` } : s) });
      const r = await run(seats(), i);
      expect(r.status).toBe("refused");
      expect(r.refusedWhy).toMatch(/S4 quotes the current site's copy/);
    });
  it("drops a concept whose headline quotes it", async () => {
    resetJudge();
    const m = [member("beta", { vendor: "anthropic", headline: () => AR }),
      member("alpha", { vendor: "google", model: "gemini-3-pro" }),
      member("gamma", { vendor: "anthropic" })];
    const r = await run(m, rework());
    expect(JSON.stringify(r.dropped)).toMatch(/headline quotes the current/);
  });
  it("still reaches a Gemini seat with no Arabic when it is a rework",
    async () => {
      resetJudge();
      const m = seats();
      await run(m, rework());
      for (const c of m[1]!.calls) expect(hasArabic(c.prompt)).toBe(false);
    });
});
