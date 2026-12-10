import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { MARKETING_ARABIC_REVIEWER } from "@payroll/contract";
import { marketingArabicReady } from "../../src/marketing/arabic";

const ARABIC_REVIEWER = MARKETING_ARABIC_REVIEWER;
const HASH = "a".repeat(64);
const OTHER = "b".repeat(64);
const AT = "2026-12-06T10:00:00Z";
const SCRIPT = "اشتر الان من متجر نور واحصل على خصم خاص";
const GOOD = {
  texts: { caption: "عرض خاص هذا الاسبوع", speechScript: SCRIPT,
    onScreen: ["خصم خاص"] },
  brandSheetConfirmed: true,
  textsVersion: 3,
  review: { author: "copywriter", reviewer: ARABIC_REVIEWER,
    verdict: "passed", findings: [], textsVersion: 3 },
  speech: { transcript: SCRIPT,
    compare: { transcriptThresholds: { fail: 0.4 },
      protectedTerms: ["نور"] },
    minViewerConfidence: 0.8, fileHash: HASH,
    viewer: { question: "names-and-prices-said", result: "answered",
      confidence: 0.9, problemFound: false } },
  lettering: { setByRenderer: true, confirmedOnFrames: true },
  arabicCheck: true, clientHasLooked: true,
};
const ready = (over: object = {}) => marketingArabicReady(
  { ...GOOD, ...over });
const problems = (r: ReturnType<typeof ready>) =>
  r.ok && !r.ready ? r.problems.map((p) => `${p.what}:${p.who}`) : [];
const speech = (over: object) => ({ ...GOOD.speech, ...over });

describe("marketingArabicReady", () => {
  it("lets a piece with every check passed go forward", () => {
    expect(ready()).toMatchObject({ ok: true, ready: true });
  });
  it("says a piece with no Arabic is ready by this rule", () => {
    const r = marketingArabicReady({ texts: { caption: "Hello 123" } });
    expect(r).toMatchObject({ ok: true, ready: true, carriesArabic: false });
    expect(r.ok && r.ready && r.says).toMatch(/no Arabic/);
  });
  it("lists everything missing, each with who must act", () => {
    const r = marketingArabicReady({ texts: GOOD.texts,
      lettering: { setByRenderer: false, confirmedOnFrames: false } });
    expect(problems(r).sort()).toEqual([
      "brand-sheet-unconfirmed:client", "client-has-not-looked:client",
      "lettering-drawn-by-model:maker", "lettering-unconfirmed:client",
      "review-missing:arabic-editor", "texts-version-missing:operator",
      "transcript-missing:operator",
      "viewer-missing:operator"].sort());
  });
  const review = (author: string, reviewer: string, verdict = "passed",
    findings: string[] = [], textsVersion = 3) => ({ author, reviewer,
    verdict, findings, textsVersion });
  it("refuses a review by the author itself, however it is written", () => {
    for (const reviewer of ["copywriter", "Copywriter", " copywriter ",
      "ＣＯＰＹＷＲＩＴＥＲ", "COPYWRITER"]) {
      expect(problems(ready({ review: review("copywriter", reviewer) })))
        .toEqual(["review-by-author:arabic-editor"]);
    }
    expect(problems(ready({ review: review(" Arabic-Editor ",
      "arabic-editor") }))).toEqual(["review-by-author:arabic-editor"]);
  });
  it("refuses names that are not agent ids, however they compare", () => {
    for (const [author, reviewer] of [["Maker", "maker"], ["علي", "عَلي"],
      ["  ", "arabic-editor"], ["copywriter", ""], ["maker ", "maker"]]) {
      expect(ready({ review: review(author!, reviewer!) }))
        .toMatchObject({ ok: false, code: "invalid-input" });
    }
  });
  it("refuses a failed review that names no findings", () => {
    expect(ready({ review: review("copywriter", "arabic-editor", "failed") }))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("refuses unsure and failed verdicts", () => {
    const rv = (verdict: string) => problems(ready({ review: review(
      "copywriter", "arabic-editor", verdict, ["p#1"]) }));
    expect(rv("unsure")).toEqual(["review-unsure:client"]);
    expect(rv("failed")).toEqual(["review-failed:maker"]);
  });
  it("runs the comparison itself on the transcript", () => {
    const p = (transcript: string | undefined) => problems(ready({
      speech: speech({ transcript }) }));
    expect(p(SCRIPT)).toEqual([]);
    expect(p(undefined)).toEqual(["transcript-missing:operator"]);
    expect(p("")).toEqual(["transcript-missing:operator"]);
    expect(p(SCRIPT.replace("نور", "نار"))).toEqual(
      ["transcript-failed:maker"]);
    expect(p(SCRIPT + " شكرا لكم")).toEqual(["transcript-unsure:client"]);
    expect(p(SCRIPT.replace("خاص", "جديد"))).toEqual(
      ["transcript-unsure:client"]);
  });
  it("lists the differences when the transcript is unsure", () => {
    const r = ready({ speech: speech({ transcript: SCRIPT + " شكرا" }) });
    const d = r.ok && !r.ready ? r.problems[0]!.differences : [];
    expect(d).toMatchObject([{ kind: "added", transcriptWord: "شكرا" }]);
  });
  it("accepts an unsure transcript only with the client's confirmation of " +
    "this file", () => {
    const base = { transcript: SCRIPT + " شكرا لكم" };
    const run = (over: object) => ready({ speech: speech({ ...base,
      ...over }) });
    expect(run({ clientConfirmed: { fileHash: HASH, at: AT } }))
      .toMatchObject({ ok: true, ready: true });
    expect(problems(run({ clientConfirmed: { fileHash: OTHER, at: AT } })))
      .toEqual(["transcript-unsure:client"]);
    expect(problems(run({ fileHash: OTHER,
      clientConfirmed: { fileHash: HASH, at: AT } })))
      .toEqual(["transcript-unsure:client"]);
    expect(run({ clientConfirmed: { fileHash: "xyz", at: AT } }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(run({ clientConfirmed: { fileHash: HASH } }))
      .toMatchObject({ ok: false });
  });
  it("never accepts a failed transcript, whatever is confirmed", () => {
    const r = ready({ speech: speech({
      transcript: SCRIPT.replace("نور", "نار"),
      clientConfirmed: { fileHash: HASH, at: AT } }) });
    expect(problems(r)).toEqual(["transcript-failed:maker"]);
  });
  it("counts only a review that names the current texts version", () => {
    const r = (v: number | undefined, current: number | undefined = 3) => {
      const named = review("copywriter", ARABIC_REVIEWER, "passed", [], 3);
      const rv = v === undefined ? (({ textsVersion: _t, ...x }) => x)(named)
        : { ...named, textsVersion: v };
      return problems(ready({ textsVersion: current, review: rv }));
    };
    expect(r(3)).toEqual([]);
    expect(r(2)).toEqual(["review-stale:arabic-editor"]);
    expect(r(4)).toEqual(["review-stale:arabic-editor"]);
    expect(r(undefined)).toEqual(["review-stale:arabic-editor"]);
    expect(problems(ready({ textsVersion: undefined }))).toEqual(
      ["texts-version-missing:operator"]);
    expect(problems(ready({ textsVersion: 4 }))).toEqual(
      ["review-stale:arabic-editor"]);
    expect(ready({ textsVersion: 0 })).toMatchObject({ ok: false });
  });
  it("takes the reviewer from the contract", () => {
    expect(ARABIC_REVIEWER).toBe("arabic-editor");
    expect(problems(ready({ review: review("copywriter",
      "graphic-designer") }))).toEqual(
      ["review-not-by-arabic-editor:arabic-editor"]);
  });
  it("takes the Gulf reader as reviewer, never of its own text", () => {
    expect(problems(ready({ review: review("arabic-editor",
      "gulf-reader") }))).toEqual([]);
    expect(problems(ready({ review: review("gulf-reader",
      "gulf-reader") }))).toEqual(["review-by-author:arabic-editor"]);
    expect(problems(ready({ review: review("copywriter", "gulf-reader",
      "unsure") }))).toEqual(["review-unsure:client"]);
  });
  it("accepts only `fail` in the transcript thresholds", () => {
    const t = (th: object) => ready({ speech: speech({ compare: {
      ...GOOD.speech.compare, transcriptThresholds: th } }) });
    expect(t({ fail: 0.4 })).toMatchObject({ ready: true });
    for (const th of [{ pass: 0.1, fail: 0.4 }, {}, { pass: 0.1 }]) {
      expect(t(th)).toMatchObject({ ok: false, code: "invalid-input" });
    }
    expect(ready({ speech: speech({ compare: { ...GOOD.speech.compare,
      maxDiffer: 3 } }) })).toMatchObject({ ok: false });
  });
  it("needs protected terms and the Arabic editor as reviewer", () => {
    const noTerms = speech({ compare: { ...GOOD.speech.compare,
      protectedTerms: [] } });
    expect(ready({ speech: noTerms })).toMatchObject(
      { ok: false, code: "invalid-input" });
    expect(problems(ready({ review: { author: "copywriter",
      reviewer: "social-media-manager", verdict: "passed", findings: [],
      textsVersion: 3 } })))
      .toEqual(["review-not-by-arabic-editor:arabic-editor"]);
  });
  it("does not accept a verdict string for the comparison", () => {
    expect(ready({ speech: speech({ comparison: "passed" }) }))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("refuses a viewer that is unsure, found a problem or did not answer",
    () => {
      const v = (over: object) => problems(ready({ speech: speech({
        viewer: { ...GOOD.speech.viewer, ...over } }) }));
      expect(v({ confidence: 0.79 })).toEqual(["viewer-unsure:client"]);
      expect(v({ confidence: 0.8 })).toEqual([]);
      expect(v({ problemFound: true })).toEqual(
        ["viewer-found-problem:maker"]);
      expect(v({ result: "not-applicable" })).toEqual(
        ["viewer-not-answered:operator"]);
      expect(v({ result: "not-answered" })).toEqual(
        ["viewer-not-answered:operator"]);
      expect(ready({ speech: speech({ viewer: { question: "motion",
        result: "answered", confidence: 1, problemFound: false } }) }))
        .toMatchObject({ ok: false });
      expect(problems(ready({ speech: speech({ viewer: undefined }) })))
        .toEqual(["viewer-missing:operator"]);
    });
  it("takes the operator's settings as arguments", () => {
    const hi = speech({ minViewerConfidence: 0.95 });
    expect(problems(ready({ speech: hi }))).toEqual(
      ["viewer-unsure:client"]);
    const strict = speech({ compare: { ...GOOD.speech.compare,
      transcriptThresholds: { fail: 0.01 } },
    transcript: SCRIPT.replace("الان", "الانا") });
    expect(problems(ready({ speech: strict }))).toEqual(
      ["transcript-failed:maker"]);
    const loose = speech({ compare: { ...GOOD.speech.compare,
      transcriptThresholds: { fail: 0.99 } },
    transcript: SCRIPT.replace("الان", "الانا") });
    expect(problems(ready({ speech: loose }))).toEqual(
      ["transcript-unsure:client"]);
  });
  it("needs the speech check when the script has Arabic", () => {
    const r = ready({ speech: undefined });
    expect(problems(r)).toEqual(["transcript-missing:operator",
      "viewer-missing:operator"]);
    const none = { ...GOOD, texts: { caption: GOOD.texts.caption,
      onScreen: GOOD.texts.onScreen }, speech: undefined };
    expect(marketingArabicReady(none)).toMatchObject({ ready: true });
  });
  it("needs the on-screen check when a line on screen has Arabic", () => {
    expect(problems(ready({ lettering: undefined }))).toEqual([
      "lettering-origin-missing:maker", "lettering-unconfirmed:client"]);
    const none = { ...GOOD, texts: { ...GOOD.texts, onScreen: ["Sale"] },
      lettering: undefined };
    expect(marketingArabicReady(none)).toMatchObject({ ready: true });
    expect(problems(ready({ lettering: { setByRenderer: false,
      confirmedOnFrames: true } })))
      .toEqual(["lettering-drawn-by-model:maker"]);
  });
  it("lets the client's setting decide whether the client must look", () => {
    expect(ready({ arabicCheck: true, clientHasLooked: false }))
      .toMatchObject({ ready: false });
    expect(ready({ arabicCheck: false, clientHasLooked: false }))
      .toMatchObject({ ready: true });
    expect(ready({ arabicCheck: undefined, clientHasLooked: false }))
      .toMatchObject({ ready: false });
  });
  it("refuses a claim of no Arabic over Arabic text, and the reverse", () => {
    expect(ready({ carriesArabic: false })).toMatchObject(
      { ok: false, code: "invalid-input" });
    expect(marketingArabicReady({ carriesArabic: true,
      texts: { caption: "Hello" } })).toMatchObject({ ok: false });
    expect(ready({ carriesArabic: true })).toMatchObject({ ready: true });
  });
  it("refuses input that is not valid, and never throws", () => {
    const thrower = { get texts() { throw new Error("boom"); } };
    const proxy = new Proxy({}, { get() { throw new Error("boom"); },
      has() { throw new Error("boom"); },
      ownKeys() { throw new Error("boom"); } });
    for (const bad of [null, undefined, 5, "x", [], {}, thrower, proxy,
      { ...GOOD, review: { author: "", reviewer: "", verdict: "passed",
        findings: [] } },
      { ...GOOD, speech: speech({ minViewerConfidence: 2 }) },
      { ...GOOD, extra: 1 }]) {
      expect(() => marketingArabicReady(bad)).not.toThrow();
      expect(marketingArabicReady(bad)).toMatchObject({ ok: false });
    }
  });
  it("is never ready with an unsure, failed or missing check", () => {
    const verdict = fc.constantFrom("passed", "failed", "unsure");
    const tr = fc.constantFrom("same", "other", "extra", "none");
    fc.assert(fc.property(
      fc.boolean(), fc.boolean(), fc.boolean(), fc.boolean(), verdict, tr,
      fc.double({ min: 0, max: 1, noNaN: true }),
      fc.constantFrom("answered", "not-applicable"), fc.boolean(),
      fc.boolean(), fc.boolean(),
      fc.constantFrom("copywriter", "arabic-editor"),
      (sheet, look, onSet, onConf, rv, t, conf, res, prob, present, check,
        by) => {
        const transcript = { same: SCRIPT, other: "ا ب ت ث ج ح خ د ذ",
          extra: SCRIPT + " شكرا لكم", none: undefined }[t];
        const r = marketingArabicReady({ texts: GOOD.texts,
          brandSheetConfirmed: sheet, textsVersion: 3,
          review: present ? { author: "copywriter", reviewer: by,
            verdict: rv, findings: ["p#1"], textsVersion: 3 } : undefined,
          speech: { transcript, compare: GOOD.speech.compare,
            minViewerConfidence: 0.8, fileHash: HASH,
            viewer: res === "answered" ? { question: "names-and-prices-said",
              result: res, confidence: conf, problemFound: prob }
              : { question: "names-and-prices-said", result: res } },
          lettering: { setByRenderer: onSet, confirmedOnFrames: onConf },
          arabicCheck: check, clientHasLooked: look });
        const good = sheet && onSet && onConf && present
          && by !== "copywriter" && rv === "passed" && t === "same"
          && res === "answered" && conf >= 0.8 && !prob && (!check || look);
        expect(r.ok && r.ready).toBe(good);
        if (!good) expect(r.ok && !r.ready && r.problems.length > 0).toBe(true);
      }), { numRuns: 1000 });
  });
});
