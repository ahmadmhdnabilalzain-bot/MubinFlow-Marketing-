// Review (capc-gl): input a real page can hand these effects, and what
// they leave behind when they are taken off an element.
import { describe, expect, it, vi } from "vitest";
import { asButton, keyHandler } from "./events";
import { foldOf, peelAngle, peelShapes, restFold } from "./peel";
import { tearProgress, tearShapes, tearEdge } from "./tear";

function fakeEl(init: Record<string, string> = {}) {
  const a = new Map(Object.entries(init));
  return { a,
    getAttribute: (k: string) => a.get(k) ?? null,
    setAttribute: (k: string, v: string) => { a.set(k, v); },
    removeAttribute: (k: string) => { a.delete(k); } };
}
const key = (k: string, target: unknown, currentTarget: unknown) =>
  ({ key: k, target, currentTarget, preventDefault: vi.fn() }) as never;

describe("keyboard", () => {
  it("Enter on the card toggles it", () => {
    const el = {}, on = vi.fn();
    const e = key("Enter", el, el);
    keyHandler(on)(e);
    expect(on).toHaveBeenCalledTimes(1);
  });
  it("Enter on a link inside the card is left to the link", () => {
    const card = {}, link = {}, on = vi.fn();
    const e = key("Enter", link, card);
    keyHandler(on)(e);
    expect(on).not.toHaveBeenCalled();
    expect((e as unknown as { preventDefault: () => void })
      .preventDefault).not.toHaveBeenCalled();
  });
});

describe("taking the effect off", () => {
  it("puts back the attributes it set on the element", () => {
    const el = fakeEl({ role: "region", "aria-label": "Offer" });
    const undo = asButton(el as never, "Flip the card");
    expect(el.a.get("role")).toBe("button");
    expect(el.a.get("aria-label")).toBe("Flip the card");
    undo();
    expect(Object.fromEntries(el.a)).toEqual({ role: "region",
      "aria-label": "Offer" });
  });
  it("removes attributes the element did not have", () => {
    const el = fakeEl();
    asButton(el as never)();
    expect(el.a.size).toBe(0);
  });
});

describe("an element with no size yet (hidden, or not laid out)", () => {
  const zero = { w: 0, h: 0 };
  it("peel stays flat and every number is finite", () => {
    expect(foldOf(30, zero)).toBe(0);
    expect(peelAngle(0, zero)).toBe(0);
    expect(restFold(0, zero)).toBe(0);
    const s = peelShapes(0, zero, false);
    for (const p of [...s.base, ...s.flap]) {
      expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
    }
    expect(Number.isFinite(s.angle)).toBe(true);
  });
  it("tear progress is zero, not NaN, and the shapes are finite", () => {
    expect(tearProgress(0, 0)).toBe(0);
    expect(tearProgress(40, 0)).toBe(0);
    const s = tearShapes(zero, 0, tearProgress(0, 0), tearEdge(24, 3, 7),
      false);
    for (const p of [...s.stub, ...s.body]) {
      expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
    }
  });
});
