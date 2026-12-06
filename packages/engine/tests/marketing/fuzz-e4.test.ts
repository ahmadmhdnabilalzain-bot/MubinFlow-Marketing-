import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { INHERITED } from "./inherited";
import * as common from "../../src/marketing/common";
import * as gates from "../../src/marketing/gates";
import * as lifecycle from "../../src/marketing/lifecycle";
import * as level from "../../src/marketing/level";
import * as scope from "../../src/marketing/scope";
import * as conditions from "../../src/marketing/conditions";
import * as moves from "../../src/marketing/lifecycle-moves";
import * as triggers from "../../src/marketing/triggers";
import * as statusRelease from "../../src/marketing/status-release";
import * as status from "../../src/marketing/status";
import * as major from "../../src/marketing/major";

/** Every export of every file this unit owns, found by iterating the
 * modules, so a new export is fuzzed without anyone adding it here. */
const modules: Record<string, Record<string, unknown>> = { common, gates,
  lifecycle, level, scope, conditions, moves, triggers, statusRelease,
  status, major };

/** Objects that throw when they are read, in every way one can be. */
const boom = () => { throw new Error("hostile"); };
const hostile: unknown[] = [
  { get artifact() { return boom(); }, get scope() { return boom(); } },
  new Proxy({}, { get: boom, has: boom, ownKeys: boom,
    getOwnPropertyDescriptor: boom, getPrototypeOf: boom }),
  new Proxy([], { get: boom, has: boom, ownKeys: boom }),
  [{ get artifact() { return boom(); } }],
  { artifact: "client-brief", get version() { return boom(); } },
  { toString: boom, valueOf: boom },
];
type Fn = (...a: unknown[]) => unknown;
const fns: [string, Fn][] = Object.entries(modules).flatMap(([file, m]) =>
  Object.entries(m).filter(([, v]) => typeof v === "function")
    .map(([name, v]): [string, Fn] => [`${file}.${name}`, v as Fn]));

describe("no export throws on a hostile object", () => {
  it.each(fns)("%s", (_name, fn) => {
    for (const h of hostile) {
      for (const args of [[h], [h, {}], [{}, h], [h, h, h],
        ["client-brief", [h], h], [[h], h], [{ review: "on", pauses: [h] }]]) {
        expect(() => fn(...args)).not.toThrow();
      }
    }
  });
});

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
    for (const s of INHERITED) {
      for (const args of [[s], [s, {}], [s, null], [{}, s], [null, s],
        [s, s]]) {
        expect(() => fn(...args)).not.toThrow();
      }
    }
    for (const args of [[], [undefined], [null], [{}], [{}, {}],
      [null, null], [undefined, undefined], [[], []], ["", "", ""]]) {
      expect(() => fn(...args)).not.toThrow();
    }
  });
});
