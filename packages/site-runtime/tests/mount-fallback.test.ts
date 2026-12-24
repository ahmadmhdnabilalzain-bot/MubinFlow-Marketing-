// A block that gives up its canvas must let the poster show again: a
// page hides the poster while `data-ready` is set.
import { describe, expect, it } from "vitest";
import { mountBlock } from "../src/scenes/mount";
import type { Env } from "../src/capabilities";

describe("a block that falls back to its poster", () => {
  it("is not left marked ready", async () => {
    let removed = false;
    const el = { dataset: { ready: "true" } as Record<string, string>,
      querySelector: () => ({ remove: () => { removed = true; } }),
      ownerDocument: { createElement: () => {
        throw new Error("no canvas here");
      } } } as unknown as HTMLElement;
    const env = { webgl: true, width: 1440, dpr: 1 } as Env;
    const block = mountBlock(el, env, {}, async () => {
      throw new Error("unused");
    }, "x");
    await block.ready();
    expect([block.form(), removed, el.dataset.ready])
      .toEqual(["static", true, undefined]);
  });
});
