import { describe, expect, it } from "vitest";
import fc from "fast-check";
import type {
  MarketingAttemptDecision,
  MarketingCostEntry,
  MarketingOperatorRelease,
} from "@payroll/contract";
import {
  marketingMayAttempt, marketingSettle,
} from "../../src/marketing/attempts";
import type {
  MarketingAttemptMade, MarketingAttemptRequest,
} from "../../src/marketing/attempts";
import { RATE } from "./e6-kit";

const op = { userId: "u1", name: "Op", role: "operator" } as const;
const release = (over: object = {}): MarketingOperatorRelease =>
  ({ release: "rel1", signedBy: op, piece: "p1", step: "s1", ...over }) as
  MarketingOperatorRelease;
const decision = (over: object = {}): MarketingAttemptDecision =>
  ({ id: "d1", client: "c1", piece: "p1", step: "s1",
    refused: "third-attempt", why: "x", choice: "allow-one", by: op,
    at: "2026-12-06T09:00:00Z", ...over }) as MarketingAttemptDecision;
const req = (over: Partial<MarketingAttemptRequest> = {}):
  MarketingAttemptRequest => ({
  piece: "p1", step: "s1", declaredSteps: [{ id: "s1" }], attempts: [],
  pieceEstimate: 100, costSoFar: 0, callEstimate: 50,
  settings: { attemptsPerStep: 2, pieceCeilingFactor: 2 }, ...over,
});
const charged = (n: number, via?: string[]): MarketingAttemptMade[] =>
  Array.from({ length: n }, () => ({ step: "s1",
    outcome: "charged" as const, ...(via ? { via } : {}) }));
const code = (r: ReturnType<typeof marketingMayAttempt>) =>
  r.ok ? "ok" : r.code;

describe("marketingMayAttempt", () => {
  it("allows a first and a second paid attempt", () => {
    expect(marketingMayAttempt(req())).toMatchObject({ attemptNumber: 1 });
    expect(marketingMayAttempt(req({ attempts: charged(1) })))
      .toMatchObject({ ok: true, attemptNumber: 2 });
  });
  it("refuses a step that was not declared", () => {
    expect(code(marketingMayAttempt(req({ declaredSteps: [] }))))
      .toBe("undeclared-step");
  });
  it("refuses a third paid attempt", () => {
    expect(code(marketingMayAttempt(req({ attempts: charged(2) }))))
      .toBe("third-attempt");
  });
  it("does not count refused or failed-uncharged calls as attempts", () => {
    const some: MarketingAttemptMade[] = [
      { step: "s1", outcome: "refused" },
      { step: "s1", outcome: "charged" }];
    expect(code(marketingMayAttempt(req({ attempts: some })))).toBe("ok");
  });
  it("stops a step after two unpaid calls", () => {
    const two: MarketingAttemptMade[] = [
      { step: "s1", outcome: "refused" },
      { step: "s1", outcome: "failed-uncharged" }];
    expect(code(marketingMayAttempt(req({ attempts: two }))))
      .toBe("unpaid-calls");
  });
  it("ignores attempts on other steps", () => {
    const other = charged(2).map((a) => ({ ...a, step: "s2" }));
    expect(code(marketingMayAttempt(req({ attempts: other })))).toBe("ok");
  });
  it("refuses a cost past the ceiling, allows exactly the ceiling", () => {
    expect(code(marketingMayAttempt(req({ costSoFar: 151 }))))
      .toBe("past-ceiling");
    expect(code(marketingMayAttempt(req({ costSoFar: 150 })))).toBe("ok");
  });
  it("refuses a batch larger than one", () => {
    expect(code(marketingMayAttempt(req({ batchSize: 2 })))).toBe("batch");
    expect(code(marketingMayAttempt(req({ batchSize: 1 })))).toBe("ok");
  });
  it("lets a release for this piece and step allow it, once", () => {
    const base = { attempts: charged(2) };
    const ok = marketingMayAttempt(req({ ...base, release: release() }));
    expect(ok).toMatchObject({ ok: true, via: ["rel1"] });
    const again = req({ attempts: charged(3, ["rel1"]),
      release: release() });
    expect(code(marketingMayAttempt(again))).toBe("third-attempt");
  });
  it("refuses a release for another piece, step or signer", () => {
    const base = { attempts: charged(2) };
    for (const bad of [{ piece: "p2" }, { step: "s2" },
      { signedBy: { ...op, role: "client-owner" } }]) {
      expect(code(marketingMayAttempt(req({ ...base,
        release: release(bad) })))).toBe("third-attempt");
    }
  });
  it("allow-one allows exactly one further attempt", () => {
    const d = [decision()];
    const one = marketingMayAttempt(req({ attempts: charged(2),
      decisions: d }));
    expect(one).toMatchObject({ ok: true, via: ["d1"] });
    const two = req({ attempts: charged(3, ["d1"]), decisions: d });
    expect(code(marketingMayAttempt(two))).toBe("third-attempt");
  });
  it("make-another-way and drop allow none", () => {
    for (const choice of ["make-another-way", "drop"]) {
      expect(code(marketingMayAttempt(req({ attempts: charged(2),
        decisions: [decision({ choice })] })))).toBe("third-attempt");
    }
  });
  it("a decision for another piece, step or refusal allows none", () => {
    for (const bad of [{ piece: "p2" }, { step: "s2" },
      { refused: "past-ceiling" }]) {
      expect(code(marketingMayAttempt(req({ attempts: charged(2),
        decisions: [decision(bad)] })))).toBe("third-attempt");
    }
  });
  it("takes the limits from the settings, not from itself", () => {
    const s = { attemptsPerStep: 4, pieceCeilingFactor: 5 };
    expect(code(marketingMayAttempt(req({ settings: s,
      attempts: charged(3), costSoFar: 450 })))).toBe("ok");
    expect(code(marketingMayAttempt(req({ settings: s,
      attempts: charged(4) })))).toBe("third-attempt");
    expect(code(marketingMayAttempt(req({ settings: s,
      costSoFar: 451 })))).toBe("past-ceiling");
    expect(code(marketingMayAttempt(req({
      settings: { attemptsPerStep: 0, pieceCeilingFactor: 2 } }))))
      .toBe("bad-input");
  });
  it("no run of allowed attempts passes the limits without a release",
    () => {
      fc.assert(fc.property(
        fc.integer({ min: 1, max: 5 }), fc.integer({ min: 1, max: 5 }),
        fc.integer({ min: 1, max: 1000 }),
        fc.array(fc.integer({ min: 0, max: 700 }), { maxLength: 30 }),
        (limit, factor, estimate, calls) => {
          let cost = 0;
          const made: MarketingAttemptMade[] = [];
          for (const c of calls) {
            const r = marketingMayAttempt(req({
              settings: { attemptsPerStep: limit,
                pieceCeilingFactor: factor },
              pieceEstimate: estimate, costSoFar: cost, callEstimate: c,
              attempts: made }));
            if (!r.ok) continue;
            cost += c;
            made.push({ step: "s1", outcome: "charged" });
          }
          expect(made.length).toBeLessThanOrEqual(limit);
          expect(cost).toBeLessThanOrEqual(factor * estimate);
        }));
    });
});

const entry = (piece: string, cost: number, aed: string) =>
  ({ id: "e", client: "c1", period: "2026-12", piece, provider: "x",
    source: { type: "other" }, cost, rate: RATE, costAed: aed,
    recordedAt: "2026-12-06T09:00:00Z" }) as MarketingCostEntry;

describe("marketingSettle", () => {
  it("gives actual cost, margin and whether it passed its estimate", () => {
    const r = marketingSettle({ piece: "p1", price: "20.00",
      estimate: 1_000_000,
      entries: [entry("p1", 600_000, "2.20"), entry("p1", 500_000, "1.84")] });
    expect(r).toMatchObject({ ok: true, actualCost: 1_100_000,
      actual: "4.04", margin: "15.96", passedEstimate: true });
  });
  it("shows a negative margin and a cost within estimate", () => {
    const r = marketingSettle({ piece: "p1", price: "1.00",
      estimate: 2_000_000, entries: [entry("p1", 600_000, "2.20")] });
    expect(r).toMatchObject({ margin: "-1.20", passedEstimate: false });
  });
  it("refuses an entry of another piece or a bad price", () => {
    const c = (o: object) => {
      const r = marketingSettle({ piece: "p1", price: "1.00",
        estimate: 1, entries: [], ...o });
      return r.ok ? "ok" : r.code;
    };
    expect(c({ entries: [entry("p2", 1, "0.01")] })).toBe("foreign-entry");
    expect(c({ price: "1" })).toBe("bad-price");
    expect(c({})).toBe("ok");
  });
});
