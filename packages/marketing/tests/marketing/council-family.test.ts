// The family brief and the rework (LEDGER 4ih, 4is, 4lc): the code
// refuses a statement set that does not know the family, a family
// brief with a live product that has no screens, a concept built on one
// product, and, on a rework, anything that quotes the current site.
import { describe, expect, it } from "vitest";
import { MarketingCouncilRun, type MarketingCouncilInput }
  from "@payroll/contract";
import { marketingRunCouncil } from "../../src/marketing";
import {
  familyDraftProblems, oldCopyQuoted,
} from "../../src/marketing/services/council-family";
import { input, resetJudge, three } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
const go = (i: MarketingCouncilInput, m = three()) =>
  marketingRunCouncil(i, m, { rng: seeded() });

const FAMILY = { products: [
  { id: "marketing", name: "Marketing", live: true },
  { id: "brokers", name: "Insurance Brokers", live: true },
  { id: "legal", name: "Legal", live: false }],
screenOf: { home: "marketing", plan: "marketing", figures: "marketing",
  orders: "brokers", invoice: "brokers", tiers: "marketing" } };

const says = (id: string, text: string) => ({ id, text });
const SET = [
  says("S1", "MubinFlow is a family: Marketing and Insurance Brokers are "
    + "live, Legal is coming soon."),
  says("S2", "Marketing buyers are owners who want work made for them."),
  says("S3", "Insurance Brokers buyers keep renewals in sheets."),
  says("S4", "Strategy statement number 4."),
  says("S5", "Strategy statement number 5."),
  says("S6", "Strategy statement number 6."),
  says("S7", "Strategy statement number 7."),
  says("S8", "Strategy statement number 8.")];
const fam = (over: Partial<MarketingCouncilInput> = {}):
  MarketingCouncilInput => ({ ...input, family: FAMILY, statements: SET,
  ...over });

describe("a statement set that knows the family", () => {
  it("is accepted when S1 names the family and each live product has "
    + "its own statement", async () => {
    resetJudge();
    const r = await go(fam());
    expect(r.status).toBe("accepted");
  });
  it("refuses S1 that names one product while the brief lists several",
    async () => {
      const one = SET.map((s) => s.id === "S1" ? says("S1", "Marketing is "
        + "a marketing service for UAE businesses.") : s);
      const r = await go(fam({ statements: one }));
      expect(r.status).toBe("refused");
      expect(r.refusedWhy).toMatch(
        /S1 names Marketing while the brief lists 3/);
    });
  it("refuses a live product with no statement of its own", async () => {
    const none = SET.map((s) => s.id === "S3" ? says("S3", "Other.") : s);
    const r = await go(fam({ statements: none }));
    expect(r.refusedWhy).toMatch(/Insurance Brokers has no statement/);
  });
  it("is not asked of a single-product brief", async () => {
    resetJudge();
    const solo = { ...input, family: { products: [{ id: "marketing",
      name: "Marketing", live: true }, { id: "legal", name: "Legal",
      live: false }], screenOf: {} } } as MarketingCouncilInput;
    expect((await go(solo)).status).toBe("accepted");
  });
});

describe("screens of every live product", () => {
  it("refuses a family brief where a live product has none", async () => {
    const some = { ...FAMILY, screenOf: { home: "marketing",
      plan: "marketing" } };
    const r = await go(fam({ family: some }));
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/Insurance Brokers has no screens/);
  });
  it("refuses a mapped screen that was not given", async () => {
    const odd = { ...FAMILY, screenOf: { ...FAMILY.screenOf,
      ghost: "brokers" } };
    expect((await go(fam({ family: odd }))).refusedWhy)
      .toMatch(/ghost is mapped to a product but is not a given screen/);
  });
});

describe("the council checks scope", () => {
  it("drops a one-product concept on a family brief and retakes the five",
    async () => {
      resetJudge();
      const r = await go(fam(), three({ outOfScope: (n) => n === 0 ? [2]
        : [] }));
      expect(r.status).toBe("accepted");
      const [first, second] = r.distinct!.rounds;
      const off = first!.scope!.find((x) => !x.holds)!;
      expect(off.pick).toBe(first!.picks[1]);
      expect(second!.picks).not.toContain(off.pick);
      expect(r.picks.map((p) => p.draft.id)).not.toContain(off.pick);
      expect(second!.scope!.every((x) => x.holds)).toBe(true);
      expect(MarketingCouncilRun.safeParse(r).success).toBe(true);
    });
  it("gives a concept off scope after three rounds to the director",
    async () => {
      resetJudge();
      const r = await go(fam(), three({ outOfScope: () => [1] }));
      expect(r.status).toBe("accepted");
      expect(r.distinct?.decided?.by).toBe("managing-director");
      expect(r.distinct?.rounds.every((x) =>
        x.scope?.some((v) => !v.holds))).toBe(true);
    });
  it("does not touch a single-product brief", async () => {
    resetJudge();
    const m = three({ outOfScope: () => [1, 2, 3] });
    const r = await go(input, m);
    expect(r.status).toBe("accepted");
    expect(r.distinct!.rounds[0]!.scope).toBeUndefined();
    const c = m[0]!.calls.find((k) => k.phase === "distinct")!;
    expect(c.prompt).not.toContain("[DATA the family]");
  });
  it("tells every member the page is the whole family's", async () => {
    resetJudge();
    const m = three();
    await go(fam(), m);
    const asked = m.flatMap((x) => x.calls.filter((k) =>
      k.phase === "draft"));
    expect(asked.length).toBeGreaterThan(0);
    for (const k of asked) {
      expect(k.prompt).toContain("page of the whole family");
      expect(k.prompt).toContain("Insurance Brokers: live");
    }
    const solo = three();
    await go(input, solo);
    expect(solo[0]!.calls.every((k) => !k.prompt.includes("whole family")))
      .toBe(true);
  });
  it("refuses a judge that gives no verdict for some concept", async () => {
    resetJudge();
    const m = three();
    m[0] = (await import("./council-kit")).member("alpha", {
      vendor: "anthropic", text: (p) => p === "distinct"
        ? '{"same":[],"why":"x","scope":[{"n":1,"holds":true,"why":"y"}]}'
        : undefined });
    const r = await go(fam(), m);
    expect(r.status).toBe("refused");
    expect(r.seats[0]!.failures.at(-1)?.phase).toBe("distinct");
  });
  it("drops a draft whose suite leaves out a live product", () => {
    const d = { suite: { live: ["Marketing"], next: [], coming: [],
      how: "x" } };
    expect(familyDraftProblems(d, fam())).toEqual([
      "its suite leaves out live product Insurance Brokers"]);
  });
  it("is never accepted by the record with a concept out of scope",
    async () => {
      resetJudge();
      const r = await go(fam());
      const rounds = r.distinct!.rounds.map((x) => ({ ...x,
        scope: x.scope!.map((s, n) => ({ ...s, holds: n !== 0 })) }));
      const e = MarketingCouncilRun.safeParse({ ...r, distinct: {
        judge: "alpha", rounds } });
      expect(JSON.stringify(e.error?.issues)).toMatch(/whole family/);
    });
});

const OLD = ["You approve every piece.",
  "You approve every piece before it is used.",
  "Fixed prices, one agency, one zip each month."];
const rework = (over: Partial<MarketingCouncilInput> = {}) =>
  fam({ rework: { oldCopy: OLD }, websiteStudy: undefined, ...over });

describe("a rework reads the current site for facts only", () => {
  it("accepts statements and concepts that quote none of it", async () => {
    resetJudge();
    expect((await go(rework())).status).toBe("accepted");
  });
  it("refuses a statement that quotes the old copy", async () => {
    const old = SET.map((s) => s.id === "S4" ? says("S4", "Buyers like "
      + "that you approve every piece before it is used, always.") : s);
    const r = await go(rework({ statements: old }));
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/S4 quotes the current site's copy/);
  });
  it("lets the same statement through when the client is upgrading",
    async () => {
      resetJudge();
      const old = SET.map((s) => s.id === "S4" ? says("S4", "Buyers like "
        + "that you approve every piece before it is used, always.") : s);
      const { rework: _r, ...up } = rework({ statements: old });
      expect((await go(up as MarketingCouncilInput)).status)
        .toBe("accepted");
    });
  it("drops a concept whose headline quotes the old copy", async () => {
    resetJudge();
    const m = three({ headline: () => "You approve every piece" });
    const r = await go(rework(), m);
    expect(r.status).toBe("refused");
    expect(JSON.stringify([r.refusedWhy, r.dropped]))
      .toMatch(/headline quotes the current/);
  });
  it("refuses a packet that carries the study of the current site",
    async () => {
      const r = await go(rework({ websiteStudy: "One long page." }));
      expect(r.refusedWhy).toMatch(/carries the study of the current site/);
    });
  it("refuses a brief that carries the current website sections",
    async () => {
      const r = await go(rework({ brief: "x\ncurrent website, looked: [1]" }));
      expect(r.refusedWhy).toMatch(/current website sections/);
    });
  it("does not send the old site's words to any member", async () => {
    resetJudge();
    const m = three();
    await go(rework(), m);
    const all = m.flatMap((x) => x.calls.map((k) => k.prompt)).join("\n");
    expect(all).not.toMatch(/One long page/);
    expect(all).toMatch(/full rework/);
  });
  it("does not call a product name or the company a quote", () => {
    const copy = ["MubinFlow - Marketing and MubinFlow - Insurance Brokers "
      + "are live.", "Made by QuotesDone Technologies in Dubai, UAE."];
    const keep = ["MubinFlow", "QuotesDone Technologies", "Dubai", "UAE",
      "MubinFlow - Marketing", "MubinFlow - Insurance Brokers"];
    const said = "MubinFlow - Marketing and MubinFlow - Insurance Brokers "
      + "are live, made by QuotesDone Technologies in Dubai.";
    expect(oldCopyQuoted(said, copy)).toBeDefined();
    expect(oldCopyQuoted(said, copy, keep)).toBeUndefined();
    expect(oldCopyQuoted("they are live and made fast", copy, keep))
      .toBeUndefined();
  });
  it("finds a whole short sentence or a five-word run", () => {
    expect(oldCopyQuoted("they say fixed prices, one agency, one zip each "
      + "month", OLD)).toBeDefined();
    expect(oldCopyQuoted("you approve every piece", ["You approve every "
      + "piece."])).toBeDefined();
    expect(oldCopyQuoted("a price list: one agency, one zip each",
      OLD)).toBeDefined();
    expect(oldCopyQuoted("a family of systems", OLD)).toBeUndefined();
  });
});
