import { describe, expect, it } from "vitest";
import {
  classifyByRules, classifyRequest, decideRevision, maySpend,
  previewsShown, reworkAllowance, revisionsLeft, REVISION_ROUNDS,
  roundsOf,
  type Classifier, type RevisionState,
} from "../../src/marketing";

const state = (pieces: number, used: RevisionState["used"] = []) =>
  ({ pieces, used });

describe("the full-rework allowance", () => {
  it("is a quarter rounded down, at least one", () => {
    expect(reworkAllowance(9)).toBe(2);
    expect(reworkAllowance(17)).toBe(4);
    expect(reworkAllowance(30)).toBe(7);
    expect(reworkAllowance(3)).toBe(1);
  });
});

describe("minor revisions", () => {
  it("4qr: two revision rounds per piece; the third is declined "
    + "politely and a new piece is offered", () => {
    const one = state(9, [{ piece: "p1", kind: "minor" }]);
    expect(decideRevision(one, "p1", "minor").ok).toBe(true);
    expect(decideRevision(one, "p2", "minor").ok).toBe(true);
    const s = state(9, [{ piece: "p1", kind: "minor" },
      { piece: "p1", kind: "minor" }]);
    const r = decideRevision(s, "p1", "minor");
    expect(r).toMatchObject({ ok: false, reason: "revision-used",
      requestRouting: true, offer: "new-piece" });
    expect(decideRevision(s, "p1", "full")).toMatchObject({ ok: false,
      reason: "revision-used", offer: "new-piece" });
    expect(r.ok === false && r.message).toMatch(/two revision rounds/);
    expect(REVISION_ROUNDS).toBe(2);
  });
  it("4qr: a flag from an older record counts as one round", () => {
    expect(roundsOf(true)).toBe(1);
    expect(roundsOf(false)).toBe(0);
    expect(roundsOf(2)).toBe(2);
    expect(roundsOf(undefined)).toBe(0);
  });
});

describe("full reworks", () => {
  it("allows 2 of 9 and refuses the 3rd", () => {
    let used: RevisionState["used"] = [];
    for (const p of ["a", "b"]) {
      expect(decideRevision(state(9, used), p, "full").ok).toBe(true);
      used = [...used, { piece: p, kind: "full" }];
    }
    expect(decideRevision(state(9, used), "c", "full")).toMatchObject(
      { ok: false, reason: "rework-quota" });
  });
  it("is once per piece, and a rework is one of the two rounds", () => {
    const s = state(30, [{ piece: "a", kind: "full" }]);
    expect(decideRevision(s, "a", "full")).toMatchObject(
      { ok: false, reason: "rework-used" });
    expect(decideRevision(s, "a", "minor").ok).toBe(true);
  });
  it("counts what is left for the buttons", () => {
    const s = state(9, [{ piece: "a", kind: "full" },
      { piece: "a", kind: "minor" }]);
    expect(revisionsLeft(s, "a")).toEqual(
      { minor: 0, full: 0, fullForPeriod: 1 });
    expect(revisionsLeft(s, "b")).toEqual(
      { minor: 2, full: 1, fullForPeriod: 1 });
  });
});

describe("sorting a request", () => {
  it("knows the clear ones by rule", () => {
    expect(classifyByRules("Please use a female voice")).toBe("minor");
    expect(classifyByRules("Change the music")).toBe("minor");
    expect(classifyByRules("We want a new idea, start again"))
      .toBe("full");
    expect(classifyByRules("Not sure about this one")).toBe("unclear");
    expect(classifyByRules("new idea but also change the music"))
      .toBe("unclear");
  });
  it("asks the classifier only when rules cannot tell", async () => {
    let calls = 0;
    const c: Classifier = { classify: async () => { calls += 1;
      return "full"; } };
    expect(await classifyRequest("female voice", c))
      .toEqual({ kind: "minor" });
    expect(calls).toBe(0);
    expect(await classifyRequest("hmm, something is off", c))
      .toEqual({ kind: "full" });
  });
  it("sends an unclear one back with the two choices, unguessed",
    async () => {
      const r = await classifyRequest("something is off");
      expect(r).toMatchObject({ kind: "ask-client",
        choices: ["minor", "full"] });
      const none: Classifier = { classify: async () => "unclear" };
      expect((await classifyRequest("hmm", none)).kind)
        .toBe("ask-client");
    });
});

describe("the payment gate", () => {
  const unpaid = { period: "2026-12-01-31d", paid: false };
  it("holds a spending unit when the month is unpaid or unknown", () => {
    expect(maySpend(unpaid, true)).toMatchObject({ ok: false });
    expect(maySpend(null, true)).toMatchObject({ ok: false });
    expect(maySpend({ period: "2026-12-01-31d", paid: true },
      true).ok).toBe(true);
  });
  it("lets a unit that spends nothing run", () => {
    expect(maySpend(unpaid, false).ok).toBe(true);
  });
  it("hides previews until paid", () => {
    expect(previewsShown(unpaid)).toBe(false);
    expect(previewsShown(null)).toBe(false);
    expect(previewsShown({ period: "2026-12-01-31d", paid: true })).toBe(true);
  });
});
