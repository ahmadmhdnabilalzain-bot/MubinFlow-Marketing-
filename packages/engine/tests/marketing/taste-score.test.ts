// Taste score sheet: invented stand-in sheets only.
import { describe, expect, it } from "vitest";
import { TASTE_LINES } from "@payroll/contract";
import { marketingTasteScore } from "../../src/marketing/taste-score";

// Nine 3s with evidence and three 2s: a mean of 2.75, above the mark.
const scored = (line: string, i: number) => i < 3
  ? { line, result: "scored", score: 2 }
  : { line, result: "scored", score: 3, evidence: "Seen in the piece." };
const sheet = (over: object = {}) => ({
  pieceId: "post-001", medium: "copy-en", purpose: "handoff",
  date: "2026-12-10", scorer: "quality-reviewer",
  makers: ["copywriter"], editors: [], blindFirst: true,
  benchmarkParagraph: "The category ships a stock skyline and a promise.",
  carriesArabic: false, openTells: [],
  lines: TASTE_LINES.map(scored),
  ...over });
const score = (s: object, written?: object) => {
  const r = marketingTasteScore({ sheet: s, written });
  if (!r.ok) throw new Error(r.message);
  return r.result;
};
const what = (s: object) => score(s).problems.map((p) => p.what);
const withLine = (line: string, l: object) => sheet({
  lines: sheet().lines.map((x) => x.line === line ? { line, ...l } : x) });

describe("computed figures", () => {
  it("passes a clean sheet and computes total and mean", () => {
    const r = score(sheet());
    expect(r).toMatchObject({ verdict: "pass", total: 33, scored: 12,
      mean: 2.75, passMark: 2.7 });
  });
  it("leaves n/a lines out of the mean", () => {
    const r = score(withLine("sound-voice",
      { result: "n/a", reason: "No sound." }));
    expect(r).toMatchObject({ scored: 11, total: 30, mean: 2.73 });
  });
  it("names each written figure that differs", () => {
    const r = score(sheet(), { total: 30, mean: 2.75, verdict: "pass" });
    expect(r.differences).toEqual([
      { figure: "total", written: 30, computed: 33 }]);
  });
  it("holds every piece to the one mark, 90 of 100", () => {
    for (const purpose of ["handoff", "pitch"]) {
      const lines = TASTE_LINES.map((line) =>
        ({ line, result: "scored", score: 2 }));
      const r = score(sheet({ purpose, lines }));
      expect(r.verdict).toBe("fix");
      expect(r.passMark).toBe(2.7);
      expect(what(sheet({ purpose, lines }))).toContain("below-pass-mark");
    }
  });
});

describe("no-zero rule", () => {
  it("fails a 0 anywhere and wants its evidence", () => {
    const s = withLine("colour", { result: "scored", score: 0 });
    expect(what(s)).toEqual(expect.arrayContaining(
      ["zero", "zero-without-evidence"]));
    expect(score(s).verdict).toBe("fix");
  });
  it("sends a 0 on the idea back to routes", () => {
    const s = withLine("idea", { result: "scored", score: 0,
      evidence: "No idea a person can repeat." });
    expect(score(s).verdict).toBe("reroute");
  });
  it("wants evidence for a 3", () => {
    expect(what(withLine("design", { result: "scored", score: 3 })))
      .toContain("three-without-evidence");
  });
});

describe("core lines and needs", () => {
  it("wants lines 1 to 3 at 2 or more", () => {
    const s = withLine("ownable", { result: "scored", score: 1 });
    expect(what(s)).toContain("core-below-two");
  });
  it("wants the benchmark paragraph", () => {
    expect(what(sheet({ benchmarkParagraph: undefined })))
      .toContain("benchmark-missing");
  });
  it("wants the attested-usage note on Arabic work", () => {
    const w = what(sheet({ carriesArabic: true }));
    expect(w).toContain("attested-note-missing");
    expect(what(sheet({ carriesArabic: true,
      attestedUsageNote: "Gulf reader: register read as Gulf." })))
      .not.toContain("attested-note-missing");
  });
  it("does not pass an unverified line", () => {
    const s = withLine("picture",
      { result: "unverified", reason: "No frame to read." });
    expect(score(s).verdict).toBe("fix");
    expect(what(s)).toContain("unverified");
  });
  it("blocks on an open tell", () => {
    const s = sheet({ openTells: [{ tell: "Stock skyline in shot 2",
      owner: "film-editor" }] });
    expect(what(s)).toContain("open-tell");
  });
  it("asks for a missing line", () => {
    const s = sheet({ lines: sheet().lines.slice(1) });
    expect(what(s)).toContain("line-missing");
  });
  it("advises when every score is the same", () => {
    const same = TASTE_LINES.map((line) =>
      ({ line, result: "scored", score: 2 }));
    expect(score(sheet({ lines: same })).advice).toHaveLength(1);
  });
});

describe("scorer is not the maker", () => {
  it("refuses a sheet scored by its maker", () => {
    const s = sheet({ scorer: "copywriter" });
    expect(what(s)).toContain("scorer-is-maker");
    expect(score(s).verdict).toBe("fix");
  });
  it("refuses a sheet scored by an editor", () => {
    const s = sheet({ editors: ["quality-reviewer"] });
    expect(what(s)).toContain("scorer-is-maker");
  });
  it("wants the first score blind", () => {
    expect(what(sheet({ blindFirst: false }))).toContain("not-blind");
  });
});

describe("refusals", () => {
  it("refuses a sheet that is not valid", () => {
    expect(marketingTasteScore({ sheet: { pieceId: "x" } }).ok).toBe(false);
    expect(marketingTasteScore(null).ok).toBe(false);
  });
});
