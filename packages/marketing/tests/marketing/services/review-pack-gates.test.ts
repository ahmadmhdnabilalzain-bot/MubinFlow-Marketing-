// Review of the pack gates (W-REVIEW, pack-gates): true pieces wrongly
// refused, and words the gates never read.
import { describe, expect, it } from "vitest";
import { marketingRunPackGates } from
  "../../../src/marketing/services/toolhost-pack-gates";

const word = (words: string) => ({ words });
const copy = (body: string, heading = "Instagram caption") => ({ assets: [
  { heading, placement: heading, headline: [], body: [word(body)],
    callToAction: { label: "Book" } }] });
const page = (path: string, english: string, arabic: string) => ({
  path, english, arabic });
const run = (artifact: string, body: Record<string, unknown>) =>
  marketingRunPackGates(artifact, body);

describe("review: the pack gates", () => {
  it("an Arabic caption with a Latin brand name is not refused",
    async () => {
      const r = await run("copy-deliverable",
        copy("احجز موعدك مع MubinFlow اليوم"));
      expect(r.faults).toEqual([]);
      expect(r.advice.join()).toMatch(/mixed script block/);
    });

  it("the client's own legal text is never refused", async () => {
    const r = await run("website-copy", { pages: [
      page("/privacy", "We never sell your data.",
        "لا نبيع بياناتك, أبداً"),
      page("/terms", "Delivery is not guaranteed.", "نص")] });
    expect(r.faults).toEqual([]);
    expect(r.advice.join()).toMatch(/never/);
  });

  it("an ordinary page is still held to the same words", async () => {
    const r = await run("website-copy", { pages: [
      page("/about", "Results guaranteed.", "نص")] });
    expect(r.faults.join()).toMatch(/absolute promise "guaranteed"/);
  });

  it("a promise on the first screen or home is read", async () => {
    const r = await run("website-copy", { pages: [],
      firstScreen: { headline: { en: "Guaranteed cool", ar: "برودة" } },
      home: { closing: { heading: { en: "Always open", ar: "مفتوح" } } } });
    expect(r.faults.join()).toMatch(/"Guaranteed"/);
    expect(r.faults.join()).toMatch(/"Always"/);
  });

  it("a path without a leading slash is still checked", async () => {
    const r = await run("website-copy", { pages: [
      page("About_Us", "x", "نص")] });
    expect(r.advice.join()).toMatch(/underscore in path/);
  });
});
