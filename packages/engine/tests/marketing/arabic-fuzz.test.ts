import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { INHERITED } from "./inherited";
import * as arabic from "../../src/marketing/arabic";
import * as normalise from "../../src/marketing/arabic-normalise";
import * as terms from "../../src/marketing/arabic-terms";
import * as compare from "../../src/marketing/arabic-compare";
import * as ready from "../../src/marketing/arabic-ready";
import * as regulated from "../../src/marketing/regulated";

/** Every export of the Arabic and regulated files, found from the
 * modules, so a new export is fuzzed without anyone adding it here. */
const modules: Record<string, Record<string, unknown>> = { arabic,
  normalise, terms, compare, ready, regulated };
type Fn = (...a: unknown[]) => unknown;
const fns: [string, Fn][] = Object.entries(modules).flatMap(([file, m]) =>
  Object.entries(m).filter(([, v]) => typeof v === "function")
    .map(([name, v]): [string, Fn] => [`${file}.${name}`, v as Fn]));

describe("no export throws, alone or paired with {} and null", () => {
  it("finds the exports", () => {
    expect(fns.length).toBeGreaterThanOrEqual(8);
  });
  it.each(fns)("%s", (_name, fn) => {
    fc.assert(fc.property(fc.anything(), (x) => {
      for (const args of [[x], [x, {}], [x, null], [{}, x], [null, x]]) {
        expect(() => fn(...args)).not.toThrow();
      }
    }), { numRuns: 400 });
    const text = fc.string({ unit: "binary" });
    fc.assert(fc.property(text, text, (a, b) => {
      expect(() => fn({ script: a, transcript: b, protectedTerms: [a],
        failAt: 0.5, activities: [a, b], table: {},
        texts: { caption: a } })).not
        .toThrow();
    }), { numRuns: 200 });
    for (const s of INHERITED) {
      for (const args of [[s], [s, {}], [s, null], [{}, s], [null, s],
        [s, s]]) {
        expect(() => fn(...args)).not.toThrow();
      }
    }
    for (const args of [[], [undefined], [null], [{}], [{}, {}],
      [null, null], [undefined, undefined]]) {
      expect(() => fn(...args)).not.toThrow();
    }
  });
});
