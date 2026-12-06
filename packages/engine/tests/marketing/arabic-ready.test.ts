import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { marketingArabicReady } from "../../src/marketing/arabic";

const GOOD = {
  carriesArabic: true, brandSheetConfirmed: true, author: "copywriter",
  review: { present: true, by: "arabic-editor", verdict: "passed" },
  speech: { comparison: "passed", viewerMinConfidence: 0.8,
    viewer: { present: true, result: "answered", confidence: 0.9,
      problemFound: false } },
  onScreen: { setByRenderer: true, confirmedOnFrames: true },
  arabicCheck: true, clientHasLooked: true,
};
const ready = (over: object = {}) => marketingArabicReady(
  { ...GOOD, ...over });
const problems = (r: ReturnType<typeof ready>) =>
  r.ok && !r.ready ? r.problems.map((p) => `${p.what}:${p.who}`) : [];

describe("marketingArabicReady", () => {
  it("lets a piece with every check passed go forward", () => {
    expect(ready()).toMatchObject({ ok: true, ready: true });
  });
  it("says a piece with no Arabic is ready by this rule", () => {
    const r = marketingArabicReady({ carriesArabic: false });
    expect(r).toMatchObject({ ok: true, ready: true, carriesArabic: false });
    expect(r.ok && r.ready && r.says).toMatch(/no Arabic/);
  });
  it("lists everything missing, each with who must act", () => {
    const r = marketingArabicReady({ carriesArabic: true,
      brandSheetConfirmed: false, author: "copywriter",
      review: { present: false },
      speech: { comparison: "missing", viewerMinConfidence: 0.8,
        viewer: { present: false } },
      onScreen: { setByRenderer: false, confirmedOnFrames: false },
      arabicCheck: true, clientHasLooked: false });
    expect(problems(r).sort()).toEqual([
      "brand-sheet-unconfirmed:client", "client-has-not-looked:client",
      "lettering-drawn-by-model:maker", "lettering-unconfirmed:client",
      "review-missing:arabic-editor", "transcript-missing:operator",
      "viewer-missing:operator"].sort());
  });
  it("refuses a review by the author itself", () => {
    expect(problems(ready({ review: { present: true, by: "copywriter",
      verdict: "passed" } }))).toEqual(["review-by-author:arabic-editor"]);
  });
  it("refuses unsure and failed verdicts", () => {
    const rv = (verdict: string) => problems(ready({ review: {
      present: true, by: "arabic-editor", verdict } }));
    expect(rv("unsure")).toEqual(["review-unsure:client"]);
    expect(rv("failed")).toEqual(["review-failed:maker"]);
  });
  it("refuses speech that is unsure or failed or heard with doubt", () => {
    const sp = (over: object) => problems(ready({ speech: {
      ...GOOD.speech, ...over } }));
    expect(sp({ comparison: "unsure" })).toEqual(["transcript-unsure:client"]);
    expect(sp({ comparison: "failed" })).toEqual(["transcript-failed:maker"]);
    expect(sp({ viewer: { ...GOOD.speech.viewer, confidence: 0.79 } }))
      .toEqual(["viewer-unsure:client"]);
    expect(sp({ viewer: { ...GOOD.speech.viewer, confidence: 0.8 } }))
      .toEqual([]);
    expect(sp({ viewer: { ...GOOD.speech.viewer, problemFound: true } }))
      .toEqual(["viewer-found-problem:maker"]);
    expect(sp({ viewer: { present: true, result: "not-applicable",
      confidence: 1, problemFound: false } }))
      .toEqual(["viewer-not-answered:operator"]);
  });
  it("lets the client's setting decide whether the client must look", () => {
    expect(ready({ arabicCheck: true, clientHasLooked: false }))
      .toMatchObject({ ready: false });
    expect(ready({ arabicCheck: false, clientHasLooked: false }))
      .toMatchObject({ ready: true });
  });
  it("needs speech and on-screen parts only when the piece has them", () => {
    expect(ready({ speech: null })).toMatchObject({ ready: true });
    expect(ready({ onScreen: null })).toMatchObject({ ready: true });
    expect(ready({ speech: undefined })).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
  it("refuses input that contradicts itself or is not valid", () => {
    expect(marketingArabicReady({ ...GOOD, carriesArabic: false }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    for (const bad of [null, undefined, 5, "x", [], {},
      { ...GOOD, review: { present: true, by: "", verdict: "passed" } },
      { ...GOOD, speech: { ...GOOD.speech, viewerMinConfidence: 2 } }]) {
      expect(marketingArabicReady(bad)).toMatchObject({ ok: false });
    }
  });
  it("is never ready with an unsure, failed or missing check", () => {
    const verdict = fc.constantFrom("passed", "failed", "unsure");
    const cmp = fc.constantFrom("passed", "failed", "unsure", "missing");
    fc.assert(fc.property(
      fc.boolean(), fc.boolean(), fc.boolean(), fc.boolean(), verdict, cmp,
      fc.double({ min: 0, max: 1, noNaN: true }),
      fc.constantFrom("answered", "not-applicable"), fc.boolean(),
      fc.boolean(), fc.boolean(),
      fc.constantFrom("copywriter", "arabic-editor"),
      (sheet, look, onSet, onConf, rv, c, conf, res, prob, present, check,
        by) => {
        const input = {
          carriesArabic: true, brandSheetConfirmed: sheet, author: "copywriter",
          review: present ? { present: true, by, verdict: rv }
            : { present: false },
          speech: { comparison: c, viewerMinConfidence: 0.8,
            viewer: { present: true, result: res, confidence: conf,
              problemFound: prob } },
          onScreen: { setByRenderer: onSet, confirmedOnFrames: onConf },
          arabicCheck: check, clientHasLooked: look };
        const r = marketingArabicReady(input);
        const good = sheet && onSet && onConf && present
          && by !== "copywriter" && rv === "passed" && c === "passed"
          && res === "answered" && conf >= 0.8 && !prob
          && (!check || look);
        expect(r.ok && r.ready).toBe(good);
        if (!good) expect(r.ok && !r.ready && r.problems.length > 0).toBe(true);
      }), { numRuns: 1000 });
  });
});
