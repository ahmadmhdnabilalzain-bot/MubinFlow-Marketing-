import { describe, expect, it } from "vitest";
import fc from "fast-check";
import * as common from "../../src/marketing/common";
import * as gates from "../../src/marketing/gates";
import * as lifecycle from "../../src/marketing/lifecycle";
import * as level from "../../src/marketing/level";
import * as scope from "../../src/marketing/scope";
import * as conditions from "../../src/marketing/conditions";

/** Every export of every file this unit owns, found by iterating the
 * modules, so a new export is fuzzed without anyone adding it here. */
const modules: Record<string, Record<string, unknown>> = { common, gates,
  lifecycle, level, scope, conditions };
type Fn = (...a: unknown[]) => unknown;
const fns: [string, Fn][] = Object.entries(modules).flatMap(([file, m]) =>
  Object.entries(m).filter(([, v]) => typeof v === "function")
    .map(([name, v]): [string, Fn] => [`${file}.${name}`, v as Fn]));

describe("no export throws, alone or paired with {} and null", () => {
  it("finds the exports", () => {
    expect(fns.length).toBeGreaterThan(11);
  });
  it.each(fns)("%s", (_name, fn) => {
    fc.assert(fc.property(fc.anything(), (x) => {
      for (const args of [[x], [x, {}], [x, null], [{}, x], [null, x],
        [x, x, x], ["client-brief", x, x], [x, [], {}]]) {
        expect(() => fn(...args)).not.toThrow();
      }
    }), { numRuns: 400 });
    for (const args of [[], [undefined], [null], [{}], [{}, {}],
      [null, null], [undefined, undefined], [[], []], ["", "", ""]]) {
      expect(() => fn(...args)).not.toThrow();
    }
  });
});
