import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { scoreFiles, screen, type PyResult, type Runner } from "../src";

const recorded = JSON.parse(readFileSync(
  new URL("./recorded.json", import.meta.url), "utf8")) as
  { results: PyResult[] };
const replay: Runner = async () => recorded.results;

describe("screen", () => {
  it("orders best first and drops clear failures", async () => {
    const scored = await scoreFiles(["a", "b", "c"], { run: replay });
    const out = screen(scored, { minAesthetic: 4 });
    expect(out.kept.map((k) => k.id)).toEqual(["noise.png", "grad.png"]);
    expect(out.kept.map((k) => k.rank)).toEqual([1, 2]);
    expect(out.dropped.map((d) => d.id)).toEqual(["flat.png"]);
    expect(out.dropped[0]?.reason).toContain("below 4");
  });
  it("never passes work on its own", () => {
    expect(screen([{ id: "x", aesthetic: 10, fit: 10 }]).passes)
      .toBe(false);
  });
  it("keeps a picture with no score and ranks it last", () => {
    const out = screen([
      { id: "none", aesthetic: null, fit: null },
      { id: "ok", aesthetic: 5, fit: null },
    ], { minAesthetic: 3, minFit: 3 });
    expect(out.kept.map((k) => k.id)).toEqual(["ok", "none"]);
  });
  it("uses prompt fit when given", () => {
    const out = screen([
      { id: "off", aesthetic: 9, fit: 1 },
      { id: "on", aesthetic: 6, fit: 8 },
    ], { minFit: 2 });
    expect(out.kept.map((k) => k.id)).toEqual(["on"]);
    expect(out.dropped[0]?.id).toBe("off");
  });
});
