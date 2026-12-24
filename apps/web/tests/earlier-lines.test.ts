// LEDGER 5bz: an old line is found however far back it stands.
import { describe, expect, it } from "vitest";
import { findLines } from "../src/server/earlier-lines";

const lines = Array.from({ length: 900 }, (_, i) =>
  i === 3 ? "client: our shop opens at seven"
    : i === 850 ? "client: the shop sells coffee" : `us: note ${i}`);
/** A made-up reader: picks the listed lines that speak of the shop. */
const reader = async (_s: string, prompt: string) => {
  const rows = prompt.split("\n").filter((l) => /^ \d+ .*shop/.test(l));
  return JSON.stringify(rows.map((l) => Number(/\d+/.exec(l)![0])));
};

describe("the finder of earlier lines", () => {
  it("reads all of them, the newest batch first", async () => {
    expect(await findLines("the shop?", lines, "c", reader)).toEqual([
      "client: the shop sells coffee",
      "client: our shop opens at seven"]);
  });
  it("planted, newer hits do not crowd out line 1 of 900", async () => {
    const many = Array.from({ length: 900 }, (_, i) => i === 0
      ? "client: the shop key is with Noor" : i > 890 ? `us: shop ${i}`
        : `us: note ${i}`);
    // asked again among the hits, it keeps the line that answers
    const best = async (s: string, prompt: string) => {
      const rows = prompt.split("\n").filter((l) => /^ \d+ .*shop/.test(l));
      const key = rows.filter((l) => l.includes("key"));
      return reader(s, (key.length ? key : rows).join("\n"));
    };
    expect(await findLines("the shop key?", many, "c", best))
      .toEqual(["client: the shop key is with Noor"]);
  });
});
