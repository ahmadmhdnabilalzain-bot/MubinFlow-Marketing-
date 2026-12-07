import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  marketingAttentionHolds, marketingViewerFinds, marketingViewerHolds,
} from "../../src/marketing";

const ALL = ["motion", "voice-tone", "artefacts"];
const a = (question: string, result: string) => ({ question, result });

describe("marketingViewerHolds", () => {
  it("holds every question the viewer did not answer", () => {
    expect(marketingViewerHolds([a("motion", "answered"),
      a("voice-tone", "not-answered"), a("artefacts", "not-answered")],
    ALL)).toEqual(["voice-tone", "artefacts"]);
  });
  it("holds every question when there is no report", () => {
    expect(marketingViewerHolds(undefined, ALL)).toEqual(ALL);
  });
  it("does not hold what does not apply, and never passes the rest", () => {
    expect(marketingViewerHolds([a("motion", "answered"),
      a("voice-tone", "not-applicable"), a("artefacts", "answered")],
    ALL)).toEqual([]);
    expect(marketingViewerHolds([a("motion", "answered")], ALL))
      .toEqual(["voice-tone", "artefacts"]);
    expect(marketingViewerHolds([a("motion", "yes"), a("voice-tone", "")],
      ALL)).toEqual(ALL);
  });
  it("holds a sound question marked not applicable when the file has "
    + "sound, and accepts it when it has none", () => {
    const answers = [a("motion", "answered"), a("voice-tone",
      "not-applicable"), a("artefacts", "not-applicable")];
    const sound = (hasSound: boolean) => ({ questions: ["voice-tone"],
      hasSound });
    expect(marketingViewerHolds(answers, ALL, sound(true)))
      .toEqual(["voice-tone"]);
    expect(marketingViewerHolds(answers, ALL, sound(false))).toEqual([]);
  });
});

describe("marketingAttentionHolds", () => {
  const IDS = ["about", "stops", "remembered"];
  const ans = (question: string, result: string, problemFound?: boolean,
    confidence = 0.9) => ({ question, result, confidence,
    ...(problemFound === undefined ? {} : { problemFound }) });
  const clear = [ans("about", "answered", false),
    ans("stops", "answered", false), ans("remembered", "answered", false)];
  it("holds nothing when all three are answered with no problem", () => {
    expect(marketingAttentionHolds(clear, IDS)).toEqual([]);
  });
  it("holds a problem found, not applicable and not answered", () => {
    expect(marketingAttentionHolds([ans("about", "answered", true),
      ans("stops", "not-applicable"), ans("remembered", "not-answered")],
    IDS)).toEqual(IDS);
  });
  it("holds a question the report leaves out, and all with no report",
    () => {
      expect(marketingAttentionHolds(clear.slice(0, 2), IDS))
        .toEqual(["remembered"]);
      expect(marketingAttentionHolds(undefined, IDS)).toEqual(IDS);
    });
  it("ignores the other questions of the report", () => {
    expect(marketingAttentionHolds([...clear,
      ans("motion", "answered", true)], IDS)).toEqual([]);
  });
  it("holds a confidence below the floor, and not one at it", () => {
    const low = [ans("about", "answered", false, 0.59),
      ans("stops", "answered", false, 0.6), clear[2]!];
    expect(marketingAttentionHolds(low, IDS)).toEqual(["about"]);
    expect(marketingAttentionHolds(low, IDS, 0.5)).toEqual([]);
    expect(marketingAttentionHolds(low, IDS, 0.7))
      .toEqual(["about", "stops"]);
  });
});

describe("a found problem or low confidence holds, on any question", () => {
  const said = fc.record({
    question: fc.constantFrom("motion", "artefacts", "voice-tone", "about"),
    result: fc.constantFrom("answered", "not-answered", "not-applicable"),
    problemFound: fc.boolean(),
    confidence: fc.double({ min: 0, max: 1, noNaN: true }) });
  const floor = fc.double({ min: 0, max: 1, noNaN: true });
  it("finds every answered question with a problem or below the floor",
    () => {
      fc.assert(fc.property(fc.array(said, { maxLength: 8 }), floor,
        (list, f) => {
          const out = marketingViewerFinds(list, f);
          for (const a of list) {
            const bad = a.result === "answered"
              && (a.problemFound || a.confidence < f);
            expect(out.includes(a.question) || !bad).toBe(true);
          }
          for (const q of out) {
            expect(list.some((a) => a.question === q
              && a.result === "answered"
              && (a.problemFound || a.confidence < f))).toBe(true);
          }
        }));
    });
  it("never clears an attention question that has a problem found or "
    + "low confidence, whatever else is said", () => {
    fc.assert(fc.property(fc.array(said, { maxLength: 8 }), floor,
      (list, f) => {
        const held = marketingAttentionHolds(list, ["about"], f);
        const mine = list.filter((a) => a.question === "about");
        const clear = mine.length > 0 && mine.every((a) =>
          a.result === "answered" && !a.problemFound
          && a.confidence >= f);
        // the last answer given for a question decides a repeated one
        const last = mine[mine.length - 1];
        const lastClear = last !== undefined && last.result === "answered"
          && !last.problemFound && last.confidence >= f;
        expect(held.length === 0).toBe(lastClear);
        if (clear) expect(held).toEqual([]);
      }));
  });
  it("holds everything asked when the report is missing", () => {
    expect(marketingAttentionHolds(undefined, ["a", "b"])).toEqual(
      ["a", "b"]);
    expect(marketingViewerFinds(undefined)).toEqual([]);
  });
});
