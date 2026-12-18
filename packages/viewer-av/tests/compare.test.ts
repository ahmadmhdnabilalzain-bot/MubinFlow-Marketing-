// The blind two-piece comparison on a scripted model door with
// recorded replies. No call is made to any model.
import { describe, expect, it } from "vitest";
import { askCompare } from "../src";
import { answer, clipFile, scripted, stillFile } from "./kit";

const side = (n: string) => ({ files: [clipFile(`${n}.mp4`)],
  stills: [stillFile(`${n}1.jpg`), stillFile(`${n}2.jpg`)] });
const said = (winner: string) => answer(JSON.stringify(
  { winner, reason: "cleaner light" }));

describe("asking which of two pieces is better", () => {
  it("sends each film as its note, no frames, labelled, no names", async () => {
    const ask = scripted(said("B"));
    const r = await askCompare(side("a"), side("b"), "the look", { ask });
    expect(r).toMatchObject({ ok: true, winner: "B",
      prices: [{ model: "claude-opus-5-5", costMicros: 10000,
        basis: "reported" }] });
    const q = ask.seen[0]!;
    const texts = q.parts.filter((p) => p.type === "text")
      .map((p) => (p as { text: string }).text);
    expect(texts.some((t) => /^A film: a film, given as notes/.test(t)))
      .toBe(true);
    expect(texts.some((t) => /^B film: a film, given as notes/.test(t)))
      .toBe(true);
    // 4ox: a side with a film has no still (they were cut from it)
    expect(q.parts.some((p) => p.type === "image")).toBe(false);
    expect(q.prompt).toContain("the look");
    expect(q.prompt).toContain("JSON Schema");
    expect(JSON.stringify(q)).not.toContain("client");
  });
  it("says why when the answer is not the shape or refused", async () => {
    const bad = await askCompare(side("a"), side("b"), "x",
      { ask: scripted(said("C")) });
    expect(bad.ok).toBe(false);
    const no = await askCompare(side("a"), side("b"), "x",
      { ask: scripted(new Error("the usage cap is spent")) });
    expect(!no.ok && no.why).toContain("cap is spent");
  });
  it("refuses a still that is not an image, before any call", async () => {
    const ask = scripted(said("A"));
    const r = await askCompare({ files: [], stills: ["x.txt"] },
      side("b"), "x", { ask });
    expect(r.ok).toBe(false);
    expect(ask.seen).toHaveLength(0);
  });
});
