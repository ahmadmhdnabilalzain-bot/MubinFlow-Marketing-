// A social caption meets the same gates as any copy before the seat or
// the client sees it, and a piece that fails is held with the reason.
import { describe, expect, it } from "vitest";
import { captionFaults, captionNotes, type CaptionRules }
  from "../src/social-caption-gate";
import type { AdLawPort } from "../src";
import { piece, rig, stub } from "./social-order-kit";

const RULES: CaptionRules = { languages: ["en", "ar"],
  never: ["artisan"], said: "Sourdough loaf AED 25, baked daily" };
const faults = (en: string, ar = "خبز طازج كل صباح", over = {}) =>
  captionFaults({ ...piece("p1"), caption: { en, ar }, ...over }, RULES);

describe("the gates a caption passes", () => {
  it("passes plain words and a price the brief holds", async () => {
    expect(await faults("Fresh sourdough, AED 25 a loaf")).toEqual([]);
  });
  it("holds a price the brief does not hold, in either script",
    async () => {
      expect((await faults("Sourdough for AED 19")).join())
        .toMatch(/price.*19/);
      expect((await faults("Sourdough", "الرغيف ١٩ درهم")).join())
        .toMatch(/price.*19/);
    });
  it("holds a phrase the client said never to say", async () => {
    expect((await faults("Artisan bread today")).join())
      .toMatch(/never to say "artisan"/);
  });
  it("only notes a claim word and an absolute word (5br)", async () => {
    expect(await faults("The cheapest bread")).toEqual([]);
    expect(await faults("Always warm bread")).toEqual([]);
    const note = async (en: string) => (await captionNotes(
      { ...piece("p1"), caption: { en, ar: "خبز" } })).join();
    expect(await note("The cheapest bread")).toMatch(/claim/);
    expect(await note("Always warm bread")).toMatch(/Always/);
  });
  it("holds a missing language and one not chosen", async () => {
    expect((await faults("Warm bread", "")).join())
      .toMatch(/Arabic is missing/);
    const one = await captionFaults(piece("p1"),
      { ...RULES, languages: ["en"] });
    expect(one.join()).toMatch(/did not choose Arabic/);
  });
  it("holds a caption over the platform's limit, tags counted",
    async () => {
      expect((await faults("bread ".repeat(400))).join())
        .toMatch(/over limit/);
      const tags = ["#a", "#b", "#c", "#d", "#e", "#f"];
      expect((await faults("Warm bread", undefined, { hashtags: tags }))
        .join()).toMatch(/too many hashtags/);
    });
});

describe("the order's door", () => {
  const bad = (id: string) => ({ ...piece(id),
    caption: { en: "Artisan bread today", ar: "خبز" } });

  it("holds the piece with the reason and never asks the seat",
    async () => {
      const s = stub({}, { count: 1 });
      s.ports.makeSet = async () => ({ ok: true, pieces: [bad("p1")] });
      s.ports.captionRules = async () => RULES;
    const r = rig(s);
      await r.tick();
      const p = (await r.state())!.pieces[0]!;
      expect(p.check).toBe("returned");
      expect(p.reasons!.join()).toMatch(/never to say/);
      expect(s.calls.senior).toBe(0);
      expect(s.calls.repair).toBe(2);
    });
  it("passes it on once the repair mends it", async () => {
    const s = stub({}, { count: 1 });
    s.ports.makeSet = async () => ({ ok: true, pieces: [bad("p1")] });
    s.ports.repair = async (_c, _o, p) => ({ ...p,
      caption: { en: "Warm bread", ar: "خبز طازج" } });
    s.ports.captionRules = async () => RULES;
    const r = rig(s);
    await r.tick();
    expect((await r.state())!.pieces[0]!.check).toBe("passed");
    expect(s.calls.senior).toBe(1);
  });
});

describe("a noticed word is judged by meaning", () => {
  const run = async (law: AdLawPort) => {
    const s = stub({}, { count: 1 });
    s.ports.makeSet = async () => ({ ok: true, pieces: [{ ...piece("p1"),
      caption: { en: "Always warm bread", ar: "خبز طازج" } }] });
    s.ports.captionRules = async () => RULES;
    s.ports.law = law;
    const r = rig(s);
    await r.tick();
    return (await r.state())!.pieces[0]!;
  };
  const road = async () => "say when it is baked";

  it("passes when the reader finds nothing wrong", async () => {
    const seen: string[] = [];
    const p = await run({ road, read: async (q) => {
      seen.push(`${q.general} ${q.notes?.join()}`);
      return { verdict: "fine" }; } });
    expect(p.check).toBe("passed");
    expect(seen[0]).toMatch(/^true .*Always/);
  });
  it("goes back only when the reader rests on a page line", async () => {
    const p = await run({ road, read: async () => ({
      verdict: "not-allowed", why: "it misleads", page: "x.md", line: 3,
      quote: "no misleading claim" }) });
    expect(p.check).toBe("returned");
    expect(p.reasons!.join()).toMatch(/x\.md line 3/);
  });
});
