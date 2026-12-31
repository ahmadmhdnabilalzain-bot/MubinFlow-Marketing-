// LEDGER 4vy, 5di, 4kg: a delivered search order reaches the fix door.
// The connector is the real one over a local WordPress that keeps its
// pages in memory; the copywriter seat's answer is the one stand-in.
import { describe, expect, it } from "vitest";
import { memoryFixLog, applyFix, approveFix }
  from "../../worker-service/src/search-fixes";
import { changeSetOf, type FindingIn }
  from "../../worker-service/src/search-set";
import { newOrder } from "../../worker-service/src/search-order";
import {
  fixDoor, proposeForOrder, shownLines, wishesOf, wordsOf, type Ask,
} from "../src";

const SITE = "https://demo.example/";
const ev = (p: string) => ({ url: `${SITE}${p}` });
const f = (id: string, level: FindingIn["level"], p: string[]):
FindingIn => ({ id, level, owner: "seo-specialist", count: p.length,
  evidence: p.map(ev) });
const set = () => changeSetOf(SITE, "2026-12-21", [
  f("title-missing", "high", ["p1/", "gone/"]),
  f("desc-missing", "medium", ["p1/"]), f("h1-missing", "medium", ["p2/"]),
  f("redirect-chain", "medium", ["p2/"])], undefined, ["en", "ar"]);
const ask: Ask = async (a) => (JSON.parse(a.task).now === "About us"
  ? "Demo Bakery | Fresh bread in Dubai" : "A line of words");

describe("the new words", () => {
  it("are one plain line within the length, or refused", () => {
    expect(wordsOf("  A title ", 60)).toBe("A title");
    for (const bad of ["", "x".repeat(61), 'say "hi"', "a\nb"]) {
      expect(() => wordsOf(bad, 60)).toThrow(/not one plain line/);
    }
  });
});


