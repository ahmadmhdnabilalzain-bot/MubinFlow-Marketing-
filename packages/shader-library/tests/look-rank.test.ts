// The picker's looks (LEDGER 4yk, 4za): every look the library holds is
// listed, says how to place it, and some ask reaches it; the same order
// gets the same answer and another order another.
import { describe, expect, it } from "vitest";
import looksJson from "../src/looks/looks.json";
import { LOOK_CATALOGUE, pickLooks, type LookCatalogueEntry }
  from "../src/look-catalogue";
import { MARKETING_SHADER_LOOKS } from "../src/named-looks";

const PAGE = 6;
/** The ask an agent would write for this entry, from its own words. */
const askFor = (e: LookCatalogueEntry) => ({ family: e.family,
  mood: e.mood[0]!, trade: `${e.name} ${e.use}`, tone: e.tone,
  motion: e.motion, seed: "order-1" });
const unreachable = (list: LookCatalogueEntry[],
  pick: typeof pickLooks): string[] => list.filter((e) => {
  const got = pick(askFor(e)).map((x) => x.id);
  const at = got.indexOf(e.id);
  // on the first page, or on a later page the picker names
  return at < 0 || Math.ceil((at + 1) / PAGE) > Math.ceil(got.length / PAGE);
}).map((e) => e.id);

describe("every look reaches the agents", () => {
  it("lists every named look and every look of the editor", () => {
    const ids = new Set(LOOK_CATALOGUE.map((e) => e.id));
    for (const l of [...MARKETING_SHADER_LOOKS, ...looksJson])
      expect(ids.has(`look.${l.id}`), l.id).toBe(true);
    expect(ids.size).toBe(LOOK_CATALOGUE.length);
  });
  it("tells the maker how to place each one", () => {
    for (const e of LOOK_CATALOGUE)
      expect(e.summary, e.id).toMatch(
        /Place: block shader-[a-z]+, (look|design) "[a-z0-9-]+"\.$/);
  });
  it("some ask reaches every look, on its first page", () => {
    expect(unreachable(LOOK_CATALOGUE, pickLooks)).toEqual([]);
    const late = LOOK_CATALOGUE.filter((e) => pickLooks(askFor(e))
      .slice(0, PAGE).every((x) => x.id !== e.id)).map((e) => e.id);
    expect(late).toEqual([]);
  }, 120_000);
  it("planted: a picker that drops one look is caught", () => {
    const lost = LOOK_CATALOGUE[3]!.id;
    const cut = ((q) => pickLooks(q).filter((x) => x.id !== lost)) as
      typeof pickLooks;
    expect(unreachable(LOOK_CATALOGUE.slice(0, 8), cut)).toEqual([lost]);
  });
  it("the same order gives the same answer, another order another",
    () => {
      const q = { mood: "calm" as const, trade: "cafe" };
      const first = (seed: string) => pickLooks({ ...q, seed })
        .slice(0, PAGE).map((e) => e.id);
      expect(first("order-1")).toEqual(first("order-1"));
      expect(first("order-1")).not.toEqual(first("order-2"));
    });
  it("ranks what a look is for up and what it is not for down", () => {
    const by = (trade: string) => pickLooks({ trade, seed: "s" })
      .map((e) => e.id);
    expect(by("tyre shop garage").slice(0, PAGE))
      .toContain("look.tyre-tread");
    const food = by("juice bar food drink");
    expect(food.indexOf("look.citrus-slices")).toBeLessThan(PAGE);
    expect(by("finance legal medical").indexOf("look.kite-wind"))
      .toBeGreaterThan(food.length / 2);
  });
  it("puts light looks first for a light ask", () => {
    const got = pickLooks({ tone: "light", seed: "s" }).slice(0, PAGE);
    expect(got.every((e) => e.tone === "light")).toBe(true);
  });
});
