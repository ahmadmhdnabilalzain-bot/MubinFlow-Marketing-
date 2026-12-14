import { describe, expect, it } from "vitest";
import { itemsOf } from "../src/judge";

const c = (id: string, ok: boolean, note = "n") => ({ id, ok,
  element: "a.btn", note, page: "p" });

describe("itemsOf", () => {
  it("groups keyboard, page and motion checks, with never ids", () => {
    const items = itemsOf([{ tag: "desktop", checks: [
      c("tab-order", true), c("focus-trap", true), c("images", true),
      c("labels", false, "no label"), c("reduced-motion", true)] }]);
    expect(items.map((i) => [i.id, i.status, i.never])).toEqual([
      ["keyboard", "PASS", ["T2"]], ["a11y", "FAIL", ["T2", "I4"]],
      ["reduced motion", "PASS", ["M5"]]]);
    expect(items[1]!.evidence).toMatch(/desktop: a\.btn: no label/);
  });

  it("fails a group if any walk fails it, and names that walk", () => {
    const items = itemsOf([
      { tag: "desktop", checks: [c("reachable", true)] },
      { tag: "phone", checks: [c("reachable", false, "off screen")] }]);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ id: "keyboard", status: "FAIL" });
    expect(items[0]!.evidence).toMatch(/phone: a\.btn: off screen/);
  });

  it("makes no item for a group that had no check", () => {
    expect(itemsOf([{ tag: "desktop", checks: [] }])).toEqual([]);
  });
});
