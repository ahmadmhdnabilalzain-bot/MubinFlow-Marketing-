// Files are checked against the official Lottie schema (follow-ups 3B,
// item 7): a file that fails is refused in words and nothing is written.
import { describe, expect, it } from "vitest";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LottieRefused, loader, lottieProblems, specProblems,
  successTick, validate, writeLottie } from "../src";
import type { Lottie } from "../src";

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
type Loose = Record<string, unknown> & { layers: Record<string, unknown>[] };

describe("the official Lottie schema", () => {
  it("accepts the loader and the tick as written", () => {
    expect(specProblems(loader())).toEqual([]);
    expect(specProblems(successTick())).toEqual([]);
  });

  it("accepts them after a trip through JSON text", () => {
    expect(specProblems(JSON.parse(JSON.stringify(loader())))).toEqual([]);
  });

  it("names a missing field in words", () => {
    const f = clone(loader()) as unknown as Loose;
    delete f["fr"];
    expect(specProblems(f)).toEqual(['the file has no "fr"']);
  });

  it("names a wrong type and where it is", () => {
    const f = clone(loader()) as unknown as Loose;
    f["w"] = "300";
    expect(specProblems(f)).toEqual(["w must be an integer"]);
  });

  it("says what a layer lacks, not what every layer type would need", () => {
    const f = clone(successTick()) as unknown as Loose;
    delete f.layers[0]!["ks"];
    expect(specProblems(f)).toEqual(['layers[0] has no "ks"']);
  });

  it("finds what our own checks do not: a fractional width", () => {
    const f = clone(successTick()) as unknown as Loose;
    f["w"] = 300.5;
    expect(validate(f)).toEqual([]);
    expect(specProblems(f)).toEqual(["w must be an integer"]);
    expect(lottieProblems(f)).toEqual(["w must be an integer"]);
  });
});

describe("writing a file", () => {
  const dir = mkdtempSync(join(tmpdir(), "lottie-"));

  it("writes a file that passes both checks, compactly", () => {
    const file = join(dir, "tick.json");
    const json = writeLottie(file, successTick());
    expect(readFileSync(file, "utf8")).toBe(json);
    expect(json).not.toMatch(/\n| "/);
    expect(JSON.parse(json)).toEqual(clone(successTick()));
  });

  it("refuses a file the schema rejects, in words, and writes nothing",
    () => {
      const f = clone(successTick()) as unknown as Loose;
      f["w"] = 300.5;
      const file = join(dir, "refused.json");
      let caught: unknown;
      try { writeLottie(file, f as unknown as Lottie); } catch (e) {
        caught = e;
      }
      expect(caught).toBeInstanceOf(LottieRefused);
      expect((caught as LottieRefused).message)
        .toBe("The Lottie file was refused: w must be an integer");
      expect(existsSync(file)).toBe(false);
    });

  it("refuses a file our own checks reject too", () => {
    const f = clone(loader()) as unknown as Loose;
    delete f["fr"];
    const file = join(dir, "no-rate.json");
    expect(() => writeLottie(file, f as unknown as Lottie))
      .toThrow(/top level: fr is missing/);
    expect(existsSync(file)).toBe(false);
  });
});
