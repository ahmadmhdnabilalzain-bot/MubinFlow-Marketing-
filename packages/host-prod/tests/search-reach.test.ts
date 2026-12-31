// LEDGER 4vy, 5di, 4kg: a delivered search order reaches the fix door.
// The connector is the real one over a local WordPress that keeps its
// pages in memory; the copywriter seat's answer is the one stand-in.
import { describe, expect, it } from "vitest";
import { memoryFixLog, applyFix, approveFix }
  from "../../worker-service/src/search-fixes";
import { newOrder } from "../../worker-service/src/search-order";
import {
  fixDoor, proposeForOrder, shownLines, wishesOf, wordsOf,
} from "../src";

describe("the new words", () => {
  it("are one plain line within the length, or refused", () => {
    expect(wordsOf("  A title ", 60)).toBe("A title");
    for (const bad of ["", "x".repeat(61), 'say "hi"', "a\nb"]) {
      expect(() => wordsOf(bad, 60)).toThrow(/not one plain line/);
    }
  });
});


