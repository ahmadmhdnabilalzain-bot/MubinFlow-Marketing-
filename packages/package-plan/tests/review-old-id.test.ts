// LEDGER 5dj: an id of an old package size, kept in a record, is refused
// in plain words; it never fails as a crash on a missing row.
import { describe, expect, it } from "vitest";
import { planMix } from "../src/mix";
import type { PackageId } from "../src/types";

describe("a package id from before the new sizes", () => {
  it.each(["twice-a-week", "four-a-week", "daily", "toString"])(
    "%s is refused in words", (id) => {
      expect(() => planMix(id as PackageId)).toThrow(
        `the package "${id}" is no longer sold: choose 12 or 24 `
        + "pieces a month");
    });
});
