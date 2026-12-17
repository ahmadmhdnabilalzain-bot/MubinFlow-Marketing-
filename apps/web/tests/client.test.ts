import { describe, expect, it } from "vitest";
import { frameFor } from "../src/client/frames";
import { ageInDays, overall, scrubForClient, spanOf } from
  "../src/client/figures";

describe("what a client may read", () => {
  it("drops a sentence that names a model", () => {
    const t = "Reach rose. Claude wrote the hook. Visits held.";
    expect(scrubForClient(t, [])).toBe("Reach rose. Visits held.");
  });
  it("replaces a rival's name or handle, whatever its case", () => {
    const t = "Do what @rivalbakes does, as Rival Bakes did.";
    const out = scrubForClient(t, ["@rivalbakes", "Rival Bakes"]);
    expect(out).not.toMatch(/rival/i);
    expect(out).toContain("a similar business");
  });
  it("shows no handle and no internal note about a rival", () => {
    const t = "We moved the next reel to the evening. Do not copy "
      + "@rivalbakes.";
    const out = scrubForClient(t, ["rivalbakes"]);
    expect(out).toBe("We moved the next reel to the evening.");
    expect(scrubForClient("Reach rose, unlike @rivalbakes.",
      ["rivalbakes"])).toBe("Reach rose, unlike a similar business.");
  });
  it("drops a sentence that says how the work was made (4bn)", () => {
    const t = "Reach rose. Seven agents worked on this. It cost us AED 40. "
      + "Machine time was 12 minutes. Visits held.";
    expect(scrubForClient(t, [])).toBe("Reach rose. Visits held.");
  });
  it("drops a sentence that names a provider or a tool (4bn)", () => {
    const t = "Reach rose. Films came from Seedance. Voice by ElevenLabs.";
    expect(scrubForClient(t, [])).toBe("Reach rose.");
  });
  it("says nothing where nothing is left", () => {
    expect(scrubForClient("GPT did this.", [])).toBeNull();
  });
});

describe("the standing of several targets", () => {
  it("is the worst of them, and not read without any", () => {
    expect(overall(["ahead", "behind", "on-the-path"])).toBe("behind");
    expect(overall(["ahead", "not-read"])).toBe("not-read");
    expect(overall([])).toBe("not-read");
  });
  it("counts an alarm's age in whole days", () => {
    expect(ageInDays("2026-12-01T08:00:00Z", "2026-12-04T07:59:00Z"))
      .toBe(2);
  });
  it("reads a span as 30 unless it says 90", () => {
    expect(spanOf("90")).toBe(90);
    expect(spanOf("7")).toBe(30);
    expect(spanOf(undefined)).toBe(30);
  });
});

describe("the frame of a piece", () => {
  it("is tall for a reel and a story, wide for a long film", () => {
    expect(frameFor("instagram", "short-video").ratio).toBeCloseTo(9 / 16);
    expect(frameFor("youtube", "long-video").ratio).toBeCloseTo(16 / 9);
  });
  it("is square when the platform is not known", () => {
    expect(frameFor("nowhere", "image")).toEqual({ ratio: 1,
      chrome: "plain" });
  });
});
