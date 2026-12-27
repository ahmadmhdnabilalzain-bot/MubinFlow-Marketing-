// What still differs from the approved picture after the repairs is told
// to our team once, however often the runner passes (LEDGER 4qh).
import { describe, expect, it, vi } from "vitest";
import { tellDiffers } from "../src/build-record";

describe("a build that still differs", () => {
  it("is told once for each build, however often it passes", async () => {
    const seen = new Set<string>();
    const told: unknown[] = [];
    const h = { db: { query: async (_q: string, p: string[]) => {
      const fresh = !seen.has(p[0]!);
      seen.add(p[0]!);
      return { rows: fresh ? [{ key: p[0] }] : [] };
    } }, time: { iso: () => "2026-12-22T00:00:00Z" },
    ports: { notify: { put: async (_c: string, n: unknown) => {
      told.push(n);
    } } } };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (let i = 0; i < 3; i++) {
      await tellDiffers(h as never, "demo", "C-0001-J001", "the headline", 1);
    }
    // a later build that still differs is a new opening
    for (let i = 0; i < 3; i++) {
      await tellDiffers(h as never, "demo", "C-0001-J001", "the headline", 2);
    }
    warn.mockRestore();
    expect([...seen]).toEqual(["match:demo:C-0001-J001:the headline",
      "match:demo:C-0001-J001:the headline-o1"]);
    expect(told).toEqual([0, 1].map(() => ({ to: { kind: "operator" },
      kind: "to-read", refersTo: ["build-differs", "c-0001-j001"] })));
  });
});
