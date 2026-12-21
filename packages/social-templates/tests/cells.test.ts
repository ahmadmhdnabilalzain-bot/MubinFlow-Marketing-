// Follow-up 3a, item 5: a body split by "·" becomes icon cells only
// when every part is short; prose stays prose.
import { describe, expect, it } from "vitest";
import { cellsOf } from "../src/cells";

const id = (s: string): string => s;
const rows = (b: string): number =>
  (cellsOf(b, id).cells.match(/class="cell"/g) ?? []).length;

describe("cellsOf", () => {
  it("short parts become cells, with | or ·", () => {
    expect(rows("3 beds | 4 baths | 1,850 sq ft | 2 cars")).toBe(4);
    expect(rows("3 beds · 4 baths · 1,850 sq ft")).toBe(3);
  });
  it("four words in a part is still a cell", () => {
    expect(rows("Four bed villa here · 4 baths")).toBe(2);
  });
  it("prose split by · stays prose, nothing dropped", () => {
    const body = "A bright corner villa with a private garden · "
      + "walking distance to the beach and the marina";
    const r = cellsOf(body, id);
    expect(r.cells).toBe("");
    expect(r.plain).toContain("private garden");
    expect(r.plain).toContain("marina");
  });
  it("one long part keeps the whole body plain", () => {
    expect(rows("3 beds · 4 baths · set in a quiet gated community "
      + "close to the school")).toBe(0);
  });
});
