import { describe, expect, it } from "vitest";
import {
  marketingAttentionHolds, marketingViewerHolds,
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
  const ans = (question: string, result: string, problemFound?: boolean) =>
    ({ question, result, ...(problemFound === undefined ? {}
      : { problemFound }) });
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
});
