// The refill round (LEDGER 4lc): when the judge's bans leave fewer than
// five, the council asks for replacements instead of refusing, twice at
// most, and every refill is written in the run record.
import { describe, expect, it } from "vitest";
import {
  MarketingCouncilRun, MARKETING_COUNCIL_REFILLS_MAX,
  type MarketingCouncilInput,
} from "@payroll/contract";
import {
  marketingCouncilRecordBody, marketingRunCouncil,
} from "../../src/marketing";
import { input, resetJudge, three } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
const go = (i: MarketingCouncilInput, m = three()) =>
  marketingRunCouncil(i, m, { rng: seeded() });
const asks = (m: ReturnType<typeof three>) => m.flatMap((x) =>
  x.calls.filter((k) => k.phase === "draft"
    && k.prompt.includes("Refill round")));
/** A runaway refill loop ends in a seat failure: the test fails, not hangs. */
const runaway = () => { let n = 0; return () => { if ((n += 1) > 60) {
  throw new Error("runaway refill loop"); } }; };
/** The judge names the pairs (1,2) and (1,3): two drafts are banned. */
const BANS_TWO = () => [[1, 2], [1, 3]];

describe("a refill instead of a refusal", () => {
  it("ends with five after one refill when two drafts are banned",
    async () => {
      resetJudge();
      const m = three({ same: (n) => n === 0 ? BANS_TWO() : [] });
      const r = await go(input, m);
      expect(r.status).toBe("accepted");
      expect(r.drafts).toHaveLength(7);
      expect(r.refills).toHaveLength(1);
      const [f] = r.refills!;
      expect(f!.round).toBe(1);
      expect(f!.asked).toHaveLength(1);
      expect(f!.drafts).toHaveLength(1);
      expect(asks(m)).toHaveLength(1);
      expect(r.picks).toHaveLength(5);
      expect(r.picks.at(-1)!.draft.id).toBe(f!.drafts[0]);
      const last = r.picks.at(-1)!;
      expect(last.backers.length).toBeGreaterThan(0);
      expect(last.backers).not.toContain(last.draft.drafter);
      expect(r.picks.every((p) => p.backers.length > 0)).toBe(true);
      expect(MarketingCouncilRun.safeParse(r).success).toBe(true);
    });
  it("tells the seat what the judge said and which ideas are banned",
    async () => {
      resetJudge();
      const m = three({ same: (n) => n === 0 ? BANS_TWO() : [] });
      const r = await go(input, m);
      const banned = r.distinct!.rounds[0]!.pairs.map(([, b]) => b);
      const ideas = r.drafts.filter((d) => banned.includes(d.id))
        .map((d) => d.centralIdea);
      expect(ideas).toHaveLength(2);
      const ask = asks(m)[0]!.prompt;
      expect(ask).toContain("do not reuse this mechanism, scene or belief");
      expect(ask).toContain("judge: scripted");
      for (const idea of ideas) expect(ask).toContain(idea);
      expect(r.refills![0]!.avoid).toContain(ideas[0]);
      expect(ask).toMatch(/Draft exactly 1\s+whole-page/);
    });
  it("keeps the rule of one statement each and two shows a screen",
    async () => {
      resetJudge();
      const r = await go(input, three({ same: (n) => n === 0 ? BANS_TWO()
        : [] }));
      const used = r.picks.flatMap((p) => p.draft.screenIds);
      for (const s of new Set(used)) {
        expect(used.filter((x) => x === s).length).toBeLessThanOrEqual(2);
      }
      const states = r.picks.map((p) => p.draft.statement);
      expect(new Set(states).size).toBe(5);
    });
  it("drops a refill draft that breaks a fixed fact", async () => {
    resetJudge();
    const r = await go(input, three({ same: (n) => n === 0 ? BANS_TWO()
      : [], headline: (n) => n === 11 ? "Smart AI for every desk"
      : undefined }));
    const bad = r.dropped.find((d) => d.id.includes("-r1-"));
    expect(bad?.why).toMatch(/AI/);
    expect(r.refills![0]!.drafts).not.toContain(bad!.id);
    expect(r.status).toBe("accepted");
    expect(r.picks.every((p) => p.draft.id !== bad!.id)).toBe(true);
  });
  it("drops a refill draft that is not the statement given", async () => {
    resetJudge();
    const m = three({ tick: runaway(), same: (n) => n === 0 ? BANS_TWO()
      : [] });
    m.forEach((x, n) => { const ask = x.ask.bind(x);
      m[n] = { ...x, ask: async (a) => {
        const got = await ask(a);
        return a.prompt.includes("Refill round") ? { ...got,
          text: got.text.replace(/"statement":"S\d"/g,
            '"statement":"S99"') } : got; } }; });
    const r = await go(input, m);
    expect(r.dropped.some((d) => d.id.includes("-r1-")
      && /not the statement given|not a statement/.test(d.why))).toBe(true);
  });
  it("asks the director after two refills when the judge keeps banning",
    async () => {
      resetJudge();
      const m = three({ same: BANS_TWO });
      const r = await go(input, m);
      expect(r.status).toBe("accepted");
      expect(r.distinct?.decided?.picks).toHaveLength(5);
      expect(r.refills).toHaveLength(2);
      expect(r.refills!.map((f) => f.round)).toEqual([1, 2]);
    });
  it("never asks a third refill when the refills clash", async () => {
    resetJudge();
    const m = three({ tick: runaway(),
    same: (n) => n === 0 ? [[1, 2], [1, 3], [1, 4],
      [1, 5]] : [], headline: (n) => n > 10 ? "One refill headline"
      : undefined });
    const r = await go(input, m);
    expect(r.status).toBe("accepted");
    expect(r.distinct?.decided?.picks).toHaveLength(5);
    expect(r.refills).toHaveLength(MARKETING_COUNCIL_REFILLS_MAX);
    const rounds = asks(m).length;
    expect(rounds).toBeGreaterThan(0);
    expect(m.every((x) => x.calls.filter((k) => k.prompt
      .includes("Refill round")).length <= MARKETING_COUNCIL_REFILLS_MAX))
      .toBe(true);
  });
  it("writes no refills field when none was needed", async () => {
    resetJudge();
    const r = await go(input);
    expect(r.status).toBe("accepted");
    expect(r.refills).toBeUndefined();
  });
  it("files a refill pick in the council record, with its backers",
    async () => {
      resetJudge();
      const r = await go(input, three({ same: (n) => n === 0 ? BANS_TWO()
        : [] }));
      const body = marketingCouncilRecordBody(r);
      expect(body.five).toHaveLength(5);
      expect(body.drafts.at(-1)!.backedBy.length).toBeGreaterThan(0);
    });
  it("asks only the seats that did not draft a refill to review it",
    async () => {
      resetJudge();
      const m = three({ same: (n) => n === 0 ? BANS_TWO() : [] });
      const r = await go(input, m);
      const mine = r.refills![0]!.drafts[0]!.split("-r")[0];
      const asked = m.filter((x) => x.calls.some((k) => k.phase === "review"
        && k.prompt.includes("Refill review"))).map((x) => x.id);
      expect(asked).not.toContain(mine);
      expect(asked.length).toBe(2);
      const note = r.reviews.filter((x) => x.comment.includes("R1:"));
      expect(note.length).toBe(2);
    });
  it("drops a refill that no seat backs and runs the next refill",
    async () => {
      resetJudge();
      let round = 0;
      const m = three({ same: (n) => n === 0 ? BANS_TWO() : [],
        refillBacks: (l) => { round += 1; return round <= 2 ? [] : l; } });
      const r = await go(input, m);
      const gone = r.dropped.filter((d) => d.id.includes("-r1-"));
      expect(gone[0]?.why).toMatch(/no seat backed it/);
      expect(r.refills![0]!.drafts).toEqual([]);
      expect(r.refills).toHaveLength(2);
      expect(r.status).toBe("accepted");
      expect(r.picks.some((p) => p.draft.id === gone[0]!.id)).toBe(false);
      expect(r.picks.every((p) => p.backers.length > 0)).toBe(true);
    });
  it("asks the director when no seat ever backs a refill", async () => {
    resetJudge();
    const m = three({ same: (n) => n === 0 ? BANS_TWO() : [],
      refillBacks: () => [], tick: runaway() });
    const r = await go(input, m);
    expect(r.status).toBe("accepted");
    expect(r.refills).toHaveLength(2);
    expect(r.refills!.every((f) => f.drafts.length === 0)).toBe(true);
    expect(r.distinct?.decided?.picks).toHaveLength(5);
  });
  it("ranks backed refills by their backers, after the main five",
    async () => {
      resetJudge();
      const m = three({ same: (n) => n === 0 ? [[1, 2], [1, 3], [1, 4],
        [1, 5]] : [] });
      const r = await go(input, m);
      expect(r.status).toBe("accepted");
      const ids = new Set(r.refills!.flatMap((f) => f.drafts));
      const at = r.picks.map((p) => ids.has(p.draft.id));
      expect(at.indexOf(true)).toBeGreaterThan(-1);
      expect(at.slice(at.indexOf(true)).every(Boolean)).toBe(true);
      const counts = r.picks.filter((p) => ids.has(p.draft.id))
        .map((p) => p.backers.length);
      expect(counts).toEqual([...counts].sort((a, b) => b - a));
    });
});

describe("the family's count of sectors", () => {
  const FAMILY = { products: [
    { id: "marketing", name: "Marketing", live: true },
    { id: "brokers", name: "Insurance Brokers", live: true }],
  screenOf: { home: "marketing", plan: "marketing", figures: "marketing",
    orders: "brokers", invoice: "brokers", tiers: "marketing" } };
  const SET = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: `S${n}`,
    text: n === 1 ? "MubinFlow is a family: Marketing and Insurance "
      + "Brokers are live." : n === 2 ? "Marketing buyers want work made "
      + "for them." : n === 3 ? "Insurance Brokers buyers keep renewals "
      + "in sheets." : `Strategy statement number ${n}.` }));
  const LINE = "count of sectors is a fact for the page";
  it("is a fact for the page in the brainstorm and the draft prompts",
    async () => {
      resetJudge();
      const m = three();
      await go({ ...input, family: FAMILY, statements: SET }, m);
      for (const phase of ["brainstorm", "draft"]) {
        const k = m[0]!.calls.find((c) => c.phase === phase)!;
        expect(k.prompt).toContain(LINE);
        expect(k.prompt).toContain("N-part object standing for the N");
      }
    });
  it("is not said on a single-product brief", async () => {
    resetJudge();
    const m = three();
    await go(input, m);
    expect(m[0]!.calls.every((c) => !c.prompt.includes(LINE))).toBe(true);
  });
});
