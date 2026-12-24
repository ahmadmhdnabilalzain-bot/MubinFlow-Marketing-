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
  piece: "p1", step: "s1", declaredSteps: [{ id: "s1" }], history: [],
  pieceEstimate: 100, callEstimate: 50,
  settings: { attemptsPerStep: 2, pieceCeilingFactor: 2 }, ...over,
});
type Via = MarketingAttemptMade["via"];
const made = (n: number, cost = 0, via?: Via, step = "s1"):
  MarketingAttemptMade[] => Array.from({ length: n }, () => ({
  piece: "p1", step, state: "succeeded" as const, cost,
  ...(via ? { via } : {}) }));
const charged = (n: number, via?: Via) => made(n, 0, via);
const code = (r: ReturnType<typeof marketingMayAttempt>) =>
  r.ok ? "ok" : r.code;
const tail = (state: MarketingAttemptMade["state"], step = "s1") =>
  ({ piece: "p1", step, state }) as MarketingAttemptMade;

describe("marketingMayAttempt", () => {
  it("allows a first and a second paid attempt", () => {
    expect(marketingMayAttempt(req())).toMatchObject({ attemptNumber: 1 });
    expect(marketingMayAttempt(req({ history: charged(1) })))
      .toMatchObject({ ok: true, attemptNumber: 2 });
  });
  it("refuses a step that was not declared", () => {
    expect(code(marketingMayAttempt(req({ declaredSteps: [] }))))
      .toBe("undeclared-step");
  });
  it("refuses a third paid attempt", () => {
    expect(code(marketingMayAttempt(req({ history: charged(2) }))))
      .toBe("third-attempt");
  });
  it("does not count refused or failed-uncharged calls as attempts", () => {
    const some = [tail("refused"), ...charged(1)];
    expect(code(marketingMayAttempt(req({ history: some })))).toBe("ok");
  });
  it("stops a step after two unpaid calls", () => {
    const two = [tail("refused"), tail("failed")];
    expect(code(marketingMayAttempt(req({ history: two }))))
      .toBe("unpaid-calls");
  });
  it("ignores attempts on other steps for the limit", () => {
    expect(code(marketingMayAttempt(req({
      history: made(2, 0, undefined, "s2") })))).toBe("ok");
  });
  it("sums the charged cost of every step of the piece itself", () => {
    const h = [...made(1, 80, undefined, "s2"), ...made(1, 70)];
    expect(code(marketingMayAttempt(req({ history: h,
      callEstimate: 50 })))).toBe("ok");
    expect(code(marketingMayAttempt(req({ history: h,
      callEstimate: 51 })))).toBe("past-ceiling");
  });
  it("refuses an entry of another piece, an unknown outcome, a charge " +
    "without a cost, an uncharged cost", () => {
    const c = (e: object) => code(marketingMayAttempt(req({
      history: [{ ...charged(1)[0]!, ...e } as MarketingAttemptMade] })));
    expect(c({ piece: "p2" })).toBe("foreign-entry");
    expect(c({ state: "paid" })).toBe("bad-input");
    expect(c({ state: "running", cost: undefined }))
      .toBe("job-in-flight");
    expect(c({ state: "failed-charged" })).toBe("ok");
    expect(c({ state: "failed-charged", cost: undefined }))
      .toBe("bad-input");
    for (const state of ["failed", "cancelled"]) {
      expect(c({ state, cost: undefined })).toBe("ok");
    }
    expect(c({ cost: undefined })).toBe("bad-input");
    expect(c({ cost: -1 })).toBe("bad-input");
    expect(c({ cost: 1.5 })).toBe("bad-input");
    expect(c({ state: "refused", cost: 5 })).toBe("bad-input");
    expect(c({})).toBe("ok");
  });
  it("refuses numbers that are too large, without throwing", () => {
    const big = Number.MAX_SAFE_INTEGER;
    expect(code(marketingMayAttempt(req({ pieceEstimate: big,
      settings: { attemptsPerStep: 2, pieceCeilingFactor: big } }))))
      .toBe("too-large");
    expect(code(marketingMayAttempt(req({ callEstimate: big,
      history: made(1, big) })))).toBe("too-large");
    expect(code(marketingMayAttempt(req({ callEstimate: 1.5 }))))
      .toBe("bad-input");
  });
  it("refuses a cost past the ceiling, allows exactly the ceiling", () => {
    expect(code(marketingMayAttempt(req({ history: made(1, 151) }))))
      .toBe("past-ceiling");
    expect(code(marketingMayAttempt(req({ history: made(1, 100),
      callEstimate: 100 })))).toBe("ok");
  });
  it("refuses a batch larger than one", () => {
    expect(code(marketingMayAttempt(req({ batchSize: 2 })))).toBe("batch");
    expect(code(marketingMayAttempt(req({ batchSize: 1 })))).toBe("ok");
  });
  // where the setting is one make, the second needs authority
  const one = { attemptsPerStep: 1, pieceCeilingFactor: 2 };
  const second = (over: Partial<MarketingAttemptRequest> = {}) =>
    req({ settings: one, history: charged(1), ...over });
  it("lets a release for this piece and step allow a second", () => {
    const ok = marketingMayAttempt(second({ release: release() }));
    expect(ok).toMatchObject({ ok: true, attemptNumber: 2,
      beyondRules: ["third-attempt"],
      via: { release: { release: "rel1" } } });
  });
  it("refuses a release for another piece, step or signer", () => {
    for (const bad of [{ piece: "p2" }, { step: "s2" },
      { signedBy: { ...op, role: "client-owner" } }]) {
      expect(code(marketingMayAttempt(second({ release: release(bad) }))))
        .toBe("third-attempt");
    }
  });
  it("allow-one allows a second, never a third", () => {
    const d = [decision()];
    expect(marketingMayAttempt(second({ decisions: d })))
      .toMatchObject({ ok: true, via: { decision: "d1" } });
    expect(code(marketingMayAttempt(second({ history: charged(2),
      decisions: d })))).toBe("third-attempt");
  });
  it("a decision covers one reason; two reasons need a release", () => {
    const both = second({ callEstimate: 500, decisions: [decision(),
      decision({ id: "d2", refused: "past-ceiling" })] });
    expect(code(marketingMayAttempt(both))).toBe("third-attempt");
    const rel = marketingMayAttempt({ ...both, release: release() });
    expect(rel).toMatchObject({ ok: true,
      beyondRules: ["third-attempt", "past-ceiling"] });
  });
  it("make-another-way and drop allow none", () => {
    for (const choice of ["make-another-way", "drop"]) {
      expect(code(marketingMayAttempt(second({
        decisions: [decision({ choice })] })))).toBe("third-attempt");
    }
  });
  it("a decision for another piece, step or refusal allows none", () => {
    for (const bad of [{ piece: "p2" }, { step: "s2" },
      { refused: "past-ceiling" }]) {
      expect(code(marketingMayAttempt(second({
        decisions: [decision(bad)] })))).toBe("third-attempt");
    }
  });
  it.each([
    ["a release", { release: release() }],
    ["a decision", { decisions: [decision()] }],
    ["a higher setting", {
      settings: { attemptsPerStep: 4, pieceCeilingFactor: 5 } }],
  ])("planted, %s never allows a third make (4k)", (_n, over) => {
    expect(code(marketingMayAttempt(req({ history: charged(2), ...over }))))
      .toBe("third-attempt");
  });
  it("takes the limits from the settings, not from itself", () => {
    expect(code(marketingMayAttempt(req({ settings: one,
      history: charged(1) })))).toBe("third-attempt");
    const wide = { attemptsPerStep: 2, pieceCeilingFactor: 5 };
    expect(code(marketingMayAttempt(req({ settings: wide,
      history: made(1, 150) })))).toBe("ok");
    expect(code(marketingMayAttempt(req({ settings: wide,
      history: made(1, 451) })))).toBe("past-ceiling");
    expect(code(marketingMayAttempt(req({
      settings: { attemptsPerStep: 0, pieceCeilingFactor: 2 } }))))
      .toBe("bad-input");
  });
});

type Auth = { rel?: MarketingOperatorRelease; dec: MarketingAttemptDecision[] };
const isPaid = (st: string) => ["succeeded", "accepted", "rejected",
  "failed-charged"].includes(st);
const STEPS = ["s1", "s2", "s3"] as const;
const authArb = fc.record({
  kind: fc.constantFrom("release", "decision"),
  good: fc.constantFrom("valid", "piece", "step", "reason", "role"),
  step: fc.constantFrom(...STEPS),
  refused: fc.constantFrom("third-attempt", "past-ceiling",
    "undeclared-step"),
  id: fc.constantFrom("a1", "a2", "a3", "a4"),
});

describe("attempt properties", () => {
  it("hold the limits however calls, steps and authority are mixed", () => {
    fc.assert(fc.property(
      fc.integer({ min: 1, max: 4 }), fc.integer({ min: 1, max: 4 }),
      fc.integer({ min: 1, max: 500 }),
      fc.array(fc.record({
        step: fc.constantFrom(...STEPS, "ghost"),
        est: fc.integer({ min: 0, max: 400 }),
        actual: fc.integer({ min: 0, max: 400 }),
        end: fc.constantFrom("succeeded", "failed-charged", "refused",
          "failed", "cancelled"),
        auth: fc.option(authArb, { nil: undefined }),
      }), { maxLength: 40 }),
      (limit, factor, estimate, calls) => {
        const history: MarketingAttemptMade[] = [];
        const settings = { attemptsPerStep: limit,
          pieceCeilingFactor: factor };
        let freeBought = 0;
        for (const c of calls) {
          const a = c.auth;
          const wrongPiece = a?.good === "piece";
          const rel = a?.kind === "release" ? release({ release: a.id,
            step: a.good === "step" ? "zz" : c.step,
            piece: wrongPiece ? "p9" : "p1",
            signedBy: { ...op, role: a.good === "role"
              ? "client-owner" : "operator" } }) : undefined;
          const decs = a?.kind === "decision" ? [decision({ id: a.id,
            step: a.good === "step" ? "zz" : c.step,
            piece: wrongPiece ? "p9" : "p1", refused: a.refused })] : [];
          const r = marketingMayAttempt({ piece: "p1", step: c.step,
            declaredSteps: STEPS.map((id) => ({ id })), history,
            pieceEstimate: estimate, callEstimate: c.est, settings,
            ...(rel ? { release: rel } : {}), decisions: decs });
          if (!r.ok) continue;
          const bought = r.via !== undefined;
          if (bought) freeBought++;
          history.push({ piece: "p1", step: c.step,
            state: c.end as "succeeded",
            ...(isPaid(c.end)
              ? { cost: Math.min(c.actual, c.est) } : {}),
            ...(r.via ? { via: r.via } : {}) });
        }
        const grouped = (s: string, pred: (h: MarketingAttemptMade) =>
          boolean) => history.filter((h) => h.step === s && pred(h)).length;
        let beyond = 0;
        for (const s of STEPS) {
          const paid = grouped(s, (h) => isPaid(h.state));
          expect(paid).toBeLessThanOrEqual(2);
          beyond += Math.max(0, paid - limit);
        }
        expect(beyond).toBeLessThanOrEqual(freeBought);
        const cost = history.reduce((a, h) => a + (h.cost ?? 0), 0);
        const viaCalls = history.filter((h) => h.via).length;
        if (viaCalls === 0) {
          expect(cost).toBeLessThanOrEqual(factor * estimate);
        }
      }));
  });
  it("without a valid release or decision, nothing goes past the limits",
    () => {
      fc.assert(fc.property(
        fc.integer({ min: 1, max: 4 }), fc.integer({ min: 1, max: 4 }),
        fc.integer({ min: 1, max: 500 }),
        fc.array(fc.record({ step: fc.constantFrom(...STEPS, "ghost"),
          est: fc.integer({ min: 0, max: 400 }),
          end: fc.constantFrom("succeeded", "failed-charged", "refused",
          "failed", "cancelled"),
          bad: fc.constantFrom("piece", "step", "reason", "role") }),
        { maxLength: 40 }),
        (limit, factor, estimate, calls) => {
          const history: MarketingAttemptMade[] = [];
          for (const c of calls) {
            const wrong = {
              piece: release({ piece: "p9" }),
              step: release({ step: "zz" }),
              role: release({ signedBy: { ...op, role: "client-owner" } }),
              reason: release({ step: "zz" }) }[c.bad];
            const r = marketingMayAttempt({ piece: "p1", step: c.step,
              declaredSteps: STEPS.map((id) => ({ id })), history,
              pieceEstimate: estimate, callEstimate: c.est,
              settings: { attemptsPerStep: limit,
                pieceCeilingFactor: factor },
              release: wrong,
              decisions: [decision({ piece: "p9", step: c.step, id: "x" }),
                decision({ step: "zz", id: "y" }),
                decision({ choice: "drop", step: c.step, id: "z" }),
                decision({ choice: "make-another-way", step: c.step,
                  id: "w" })] });
            if (!r.ok) continue;
            history.push({ piece: "p1", step: c.step,
              state: c.end as "succeeded",
              ...(isPaid(c.end) ? { cost: c.est } : {}) });
          }
          for (const s of [...STEPS, "ghost"]) {
            expect(history.filter((h) => h.step === s
              && isPaid(h.state)).length)
              .toBeLessThanOrEqual(Math.min(limit, 2));
          }
          expect(history.some((h) => h.step === "ghost")).toBe(false);
          const cost = history.reduce((a, h) => a + (h.cost ?? 0), 0);
          expect(cost).toBeLessThanOrEqual(factor * estimate);
        }));
    });
  it("releases buy up to the second make and never a third", () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 4 }),
      fc.integer({ min: 1, max: 6 }), (limit, n) => {
        const history: MarketingAttemptMade[] = [];
        const settings = { attemptsPerStep: limit, pieceCeilingFactor: 9 };
        const ids = Array.from({ length: n }, (_, i) => `r${i}`);
        let bought = 0;
        for (let i = 0; i < limit + n + 3; i++) {
          const spare = ids.find((id) => !history.some(
            (h) => h.via?.release?.release === id));
          const r = marketingMayAttempt({ piece: "p1", step: "s1",
            declaredSteps: [{ id: "s1" }], history, pieceEstimate: 1000,
            callEstimate: 1, settings,
            ...(spare ? { release: release({ release: spare }) } : {}) });
          if (!r.ok) break;
          if (r.via) bought++;
          history.push({ piece: "p1", step: "s1", state: "succeeded",
            cost: 1, ...(r.via ? { via: r.via } : {}) });
        }
        // whatever the releases and the setting, two makes and no more
        expect(history.length).toBe(2);
        expect(bought).toBe(2 - Math.min(limit, 2));
      }));
  });
});

