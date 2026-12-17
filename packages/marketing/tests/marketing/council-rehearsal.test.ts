// The rehearsal seats (LEDGER 4mq): scripted, free, and good enough to
// carry the real council code to an accepted run on a real order.
import { describe, expect, it } from "vitest";
import type { MarketingCouncilInput } from "@payroll/contract";
import {
  marketingCouncilPreflight, marketingCouncilRehearsalMembers,
  marketingRunCouncil,
} from "../../src/marketing";
import { input, resetJudge } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
const rehearse = (i: MarketingCouncilInput) => marketingRunCouncil(i,
  marketingCouncilRehearsalMembers(i), { rng: seeded() });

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
  ...[4, 5, 6, 7, 8].map((n) => says(`S${n}`, `Strategy statement ${n}.`))];

describe("the rehearsal seats", () => {
  it("carry a plain order to an accepted run, free", async () => {
    resetJudge();
    const r = await rehearse(input);
    expect(r.status, r.refusedWhy).toBe("accepted");
    expect(r.costUsd).toBe(0);
    expect(r.picks).toHaveLength(5);
    expect(r.bench?.result).toBe("won");
  });
  it("carry a family rework to an accepted run", async () => {
    resetJudge();
    const r = await rehearse({ ...input, family: FAMILY, statements: SET,
      rework: { oldCopy: ["You approve every piece before it is used."] },
      websiteStudy: undefined });
    expect(r.status, r.refusedWhy).toBe("accepted");
  });
  it("carry a run with a refill, review included", async () => {
    resetJudge();
    const m = marketingCouncilRehearsalMembers(input);
    let call = 0;
    const judge = m[0]!;
    const ask = judge.ask.bind(judge);
    m[0] = { ...judge, ask: async (a) => a.phase === "distinct" && call++ === 0
      ? { text: JSON.stringify({ same: [[1, 2], [1, 3]], why: "x" }),
        costUsd: 0 } : ask(a) };
    const r = await marketingRunCouncil(input, m, { rng: seeded(),
      judge: "alpha" });
    expect(r.status, r.refusedWhy).toBe("accepted");
    expect(r.refills).toHaveLength(1);
  });
  it("are refused by the same gates as any seat", async () => {
    const r = await rehearse({ ...input, statements: input.statements
      .slice(0, 3) });
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/strategy statements/);
  });
  it("declare no cost", () => {
    for (const m of marketingCouncilRehearsalMembers(input)) {
      expect(m.worstAskUsd?.("draft", 10_000)).toBe(0);
    }
    expect(marketingCouncilPreflight(input,
      marketingCouncilRehearsalMembers(input))).toEqual([]);
  });
});
