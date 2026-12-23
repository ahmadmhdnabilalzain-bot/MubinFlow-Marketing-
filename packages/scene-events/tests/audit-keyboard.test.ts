// A hover binding answers keyboard focus as it answers a mouse.
import { describe, expect, it } from "vitest";
import { wireHover } from "../src/wire";

function wired() {
  const calls: string[] = [];
  const fns = new Map<string, (e: unknown) => void>();
  wireHover({ contains: () => false } as never,
    { enter: () => calls.push("in"),
      leave: () => calls.push("out") } as never,
    (_t, type, fn) => { fns.set(type, fn as never); }, () => {});
  return { calls, fire: (t: string, e: object) => fns.get(t)?.(e) };
}
const target = (visible: boolean) => ({ matches: () => visible });

describe("hover by keyboard", () => {
  it("enters on visible focus and leaves when focus goes", () => {
    const w = wired();
    w.fire("focusin", { target: target(true) });
    w.fire("focusout", { relatedTarget: null });
    expect(w.calls).toEqual(["in", "out"]);
  });
  it("leaves a mouse or touch focus to the pointer rules", () => {
    const w = wired();
    w.fire("focusin", { target: target(false) });
    w.fire("focusout", { relatedTarget: null });
    expect(w.calls).toEqual([]);
  });
});
