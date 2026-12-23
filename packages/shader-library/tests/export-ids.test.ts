// Two exported looks on one page stay two: each has its own id and
// draws into its own box, a pasted copy of the same one included.
import { describe, expect, it } from "vitest";
import looksJson from "../src/looks/looks.json";
import { marketingLookExport } from "../src/looks/export";
import { marketingLookDefaults, marketingLookSchema }
  from "../src/looks/schema";
import { marketingTechniqueById } from "../src/looks/techniques";
import type { MarketingLookRow } from "../src/looks/types";
import { chromiumFound, openPage } from "../live/bundle";

const LOOKS = looksJson as MarketingLookRow[];
const html = (l: MarketingLookRow, over: Record<string, string> = {}) =>
  marketingLookExport(l, { ...marketingLookDefaults(marketingLookSchema(l,
    marketingTechniqueById(l.tech))), ...over }, "html").code;
const idOf = (code: string) => /<div id="([^"]+)"/.exec(code)![1]!;

describe("the ids of exported looks", () => {
  it("differ between looks and between settings, and repeat", () => {
    const a = html(LOOKS[0]!);
    expect(idOf(html(LOOKS[1]!))).not.toBe(idOf(a));
    expect(idOf(html(LOOKS[0]!, { colour0: "#ff0000" })))
      .not.toBe(idOf(a));
    expect(idOf(html(LOOKS[0]!))).toBe(idOf(a));
  });
});

describe.skipIf(!chromiumFound())("two exports on one page", () => {
  it("each draw in their own box", async () => {
    const { browser, page } = await openPage(" ");
    const one = html(LOOKS[0]!);
    await page.setContent(`<body>${one}${html(LOOKS[1]!)}${one}</body>`);
    await page.waitForTimeout(500);
    const per = await page.evaluate(() => Array.from(
      document.querySelectorAll("body > div"),
      (d) => d.querySelectorAll("canvas").length));
    await browser.close();
    expect(per).toEqual([1, 1, 1]);
  }, 30_000);
});
