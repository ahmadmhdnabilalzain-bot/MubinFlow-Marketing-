import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { INHERITED } from "./inherited";
import * as release from "../../src/marketing/release";
import * as carry from "../../src/marketing/carry-out";
import * as cover from "../../src/marketing/standing-cover";
import * as plan from "../../src/marketing/standing-plan";
import * as spend from "../../src/marketing/spend";
import * as due from "../../src/marketing/due";
import * as statusRelease from "../../src/marketing/status-release";

/** Every export of every file this unit owns, found by iterating the
 * modules, so a new export is fuzzed without anyone adding it here. */
const modules: Record<string, Record<string, unknown>> = { release, carry,
  cover, plan, spend, due, statusRelease };
type Fn = (...a: unknown[]) => unknown;
const fns: [string, Fn][] = Object.entries(modules).flatMap(([file, m]) =>
  Object.entries(m).filter(([, v]) => typeof v === "function")
    .map(([name, v]): [string, Fn] => [`${file}.${name}`, v as Fn]));

describe("no export throws, alone or paired with {} and null", () => {
  it("finds the exports", () => {
    expect(fns.length).toBeGreaterThan(15);
  });
  it.each(fns)("%s", (_name, fn) => {
    fc.assert(fc.property(fc.anything(), (x) => {
      for (const args of [[x], [x, {}], [x, null], [{}, x], [null, x]]) {
        expect(() => fn(...args)).not.toThrow();
      }
    }), { numRuns: 400 });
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
