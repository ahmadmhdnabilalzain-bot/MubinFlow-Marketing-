// The ceiling on the manager's paid questions holds on every shelf a
// text's talks are kept on: in memory, the tools' files and the store.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MARKETING_ARABIC_RULER_ASKS } from "@payroll/contract";
import {
  marketingTalkLine, marketingTalkMemory, marketingTalkRetry,
  type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
// @ts-expect-error the tools' shelf has no types of its own
import { talkShelf } from "../../../../../tools/lib/talk-shelf.mjs";
import { LINES } from "../../../../arabic-gate/tests/kit";
import { stubborn } from "../../../../arabic-gate/tests/stubborn";
import { marketingArabicTextHash } from "@payroll/marketing-arabic-gate";
import {
  marketingMemoryStore, marketingStoreTalks,
} from "../../../src/marketing";

const PRINT = marketingArabicTextHash(LINES).slice(0, 16);
const used = async (shelf: MarketingTalkShelf, n: number) => {
  for (let i = 0; i < n; i += 1) await shelf.claim(`t:${PRINT}:${i}`);
};

const SHELVES: [string, () => MarketingTalkShelf][] = [
  ["memory", () => marketingTalkMemory()],
  ["the tools' files", () =>
    talkShelf(mkdtempSync(join(tmpdir(), "shelf-")))],
  ["the store", () =>
    marketingStoreTalks(marketingMemoryStore(), "demo")],
];

describe.each(SHELVES)("the ceiling on %s", (_name, make) => {
  it("holds over forty runs", async () => {
    const shelf = make();
    let asked = 0;
    for (let i = 0; i < 40; i += 1) {
      const s = stubborn(shelf);
      await s.run().catch(() => {});
      asked += s.count.ruler;
    }
    expect(asked).toBeLessThanOrEqual(MARKETING_ARABIC_RULER_ASKS);
    expect(asked).toBeGreaterThan(0);
  }, 120_000);

  it("gives the one ask left to one of three runs at once", async () => {
    const shelf = make();
    await used(shelf, MARKETING_ARABIC_RULER_ASKS - 1);
    const runs = [stubborn(shelf), stubborn(shelf), stubborn(shelf)];
    await Promise.allSettled(runs.map((s) => s.run()));
    expect(runs.reduce((n, s) => n + s.count.ruler, 0)).toBe(1);
  });

  it("allows the asks again when a person releases", async () => {
    const shelf = make();
    await used(shelf, MARKETING_ARABIC_RULER_ASKS - 1);
    const s = stubborn(shelf);
    await s.run();
    await s.run();
    expect(s.count.ruler).toBe(1);
    const held = (await Promise.all(["t:editor", "t:second"].map((id) =>
      marketingTalkLine(shelf, id)))).flat()
      .filter((t) => t.state !== "confirmed");
    for (const t of held) {
      await shelf.put(marketingTalkRetry(t, "2026-12-26T09:00:00.000Z",
        { by: "account-manager", words: "Ask again." }));
    }
    await s.run();
    expect(s.count.ruler).toBeGreaterThan(1);
  });
});

describe("a shelf that cannot claim", () => {
  it("is refused before anything is asked", async () => {
    const { claim: _none, ...shelf } = marketingTalkMemory();
    const s = stubborn(shelf as MarketingTalkShelf);
    await expect(s.run()).rejects.toThrow("cannot claim");
    expect(s.count.ruler).toBe(0);
  });
});
