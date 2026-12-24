// LEDGER 5bz: an old line is read whole, however long it is.
import { describe, expect, it } from "vitest";
import { findLines } from "../src/server/earlier-lines";

const long = `client: ${"we talked about many things. ".repeat(40)}`
  + "the rear door code is with Noor";
const seen: number[] = [];
/** A made-up reader: picks the listed lines that speak of the door. */
const reader = async (_s: string, prompt: string) => {
  seen.push(prompt.length);
  const rows = prompt.split("\n").filter((l) => /^ \d+ .*door/.test(l));
  return JSON.stringify(rows.map((l) => Number(/\d+/.exec(l)![0])));
};

describe("a long old message", () => {
  it("is found by a fact late in it", async () => {
    expect(await findLines("the door?", ["us: hello", long], "c", reader))
      .toEqual([long]);
  });
  it("is found when it opens with a hash", async () => {
    const tagged = "#door is stuck\nclient: thanks";
    expect(await findLines("the door?", [tagged], "c", reader))
      .toEqual([tagged]);
  });
  it("among many long ones goes to the reader in bounded pieces",
    async () => {
      seen.length = 0;
      const filler = `us: ${"note ".repeat(1000)}`;
      const lines = [long, ...Array.from({ length: 100 }, () => filler)];
      expect(await findLines("the door?", lines, "c", reader))
        .toEqual([long]);
      expect(seen.length).toBeGreaterThan(5);
      expect(Math.max(...seen)).toBeLessThan(90_000);
    });
});
