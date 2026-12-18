// Describing a film that is not ours, by its frames, on a scripted
// model door. No call is made to any model.
import { describe, expect, it } from "vitest";
import { describeFilm } from "../src";
import { answer, clipFile, scripted } from "./kit";

const rec = () => ({
  hook: { from: "00:00", to: "00:02", text: "A cup is poured." },
  structure: [{ from: "00:00", to: "00:02", what: "Pour, then logo." }],
  cuts: { times: ["00:01"], rhythm: "One cut a second." },
  words: [{ at: "00:01", text: "Open now" }],
  speech: [], sound: [],
  callToAction: { at: "00:01", text: "Visit today" },
  lessons: [{ at: "00:00", text: "Open on the pour." }],
});

describe("describing a film by its note (4na, 4ox)", () => {
  it("returns the record, each item with its time", async () => {
    const ask = scripted(answer(JSON.stringify(rec())));
    const r = await describeFilm(clipFile(), { ask });
    if (!r.ok) throw new Error(r.why);
    expect(r.record.hook).toMatchObject({ from: 0, to: 2000 });
    expect(r.record.cuts.times).toEqual([1000]);
    expect(r.price.costMicros).toBeGreaterThan(0);
    expect(ask.seen[0]!.parts.some((p) => p.type === "image")).toBe(false);
  });
  it("asks for nothing about how many saw it, and refuses it unasked",
    async () => {
      const ask = scripted(answer(JSON.stringify({ ...rec(),
        views: 1_000_000 })));
      const r = await describeFilm(clipFile(), { ask });
      expect(r.ok).toBe(false);
      expect(ask.seen[0]!.prompt).toContain("Say nothing about how many "
        + "people saw it");
    });
  it("says the film cannot be heard", async () => {
    const ask = scripted(answer(JSON.stringify(rec())));
    await describeFilm(clipFile(), { ask });
    expect(ask.seen[0]!.prompt).toContain("you cannot hear");
  });
  it("names a file that is not a film, before any call", async () => {
    const ask = scripted(answer("{}"));
    const r = await describeFilm(__filename, { ask });
    expect(r).toEqual({ ok: false, why: "not a film with a length" });
    expect(ask.seen).toHaveLength(0);
  });
});
