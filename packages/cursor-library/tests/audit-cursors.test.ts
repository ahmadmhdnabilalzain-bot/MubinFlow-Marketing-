// The variable type wave on an Arabic headline: the words stay whole, so
// their letters stay joined, and the headline is read out as one line.
import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingCursorById, marketingCursorDefaults,
  marketingCursorSchema } from "../src/index";

afterEach(() => vi.unstubAllGlobals());

function headline(text: string) {
  const attrs = new Map<string, string>();
  const spans: { textContent: string; style: object }[] = [];
  const host = { textContent: text, innerHTML: text,
    getAttribute: (k: string) => attrs.get(k) ?? null,
    setAttribute: (k: string, v: string) => { attrs.set(k, v); },
    removeAttribute: (k: string) => { attrs.delete(k); },
    append: (s: (typeof spans)[number]) => { spans.push(s); } };
  vi.stubGlobal("document",
    { createElement: () => ({ textContent: "", style: {} }) });
  const stage = { querySelector: () => host };
  const inst = marketingCursorById("variable-type").create({
    s: marketingCursorDefaults(marketingCursorSchema("variable-type")),
    w: 400, h: 200, seed: 1, stage: stage as never });
  return { attrs, spans, inst };
}

describe("variable type wave", () => {
  it("cuts an Arabic headline into words, not letters", () => {
    const h = headline("مرحبا بكم");
    expect(h.spans.map((s) => s.textContent)).toEqual(
      ["مرحبا", " ", "بكم"]);
    expect(h.attrs.get("aria-label")).toBe("مرحبا بكم");
    h.inst.dispose?.();
    expect(h.attrs.has("aria-label")).toBe(false);
  });
  it("still cuts a Latin headline into letters", () => {
    expect(headline("Hi you").spans).toHaveLength(6);
  });
});
