import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { EMBED_TARGETS, RUNTIME_GZIP_BUDGET, RUNTIME_SOURCE,
  embedSizeGate, embedTarget, DUNE_SCENE, sizeGate } from "../src/index";

describe("the size gate", () => {
  it("passes the runtime and every target as built", () => {
    const g = embedSizeGate();
    expect(g.map((x) => x.label)).toEqual(["runtime", ...EMBED_TARGETS]);
    for (const x of g) expect(x.ok, `${x.label} ${x.gzip}`).toBe(true);
    expect(g[0]!.gzip).toBeLessThan(RUNTIME_GZIP_BUDGET / 2);
  });
  it("fails a runtime with planted bloat", () => {
    const bloat = randomBytes(8192).toString("base64");
    const g = sizeGate("runtime", `${RUNTIME_SOURCE}\n// ${bloat}`);
    expect(g.ok).toBe(false);
    expect(g.gzip).toBeGreaterThan(RUNTIME_GZIP_BUDGET);
  });
  it("fails when the budget is tighter than the runtime", () => {
    expect(embedSizeGate(512).some((x) => !x.ok)).toBe(true);
  });
  it("counts the whole of a target, not only the runtime", () => {
    const o = embedTarget("framer", DUNE_SCENE);
    expect(o.gzip).toBeGreaterThan(sizeGate("r", RUNTIME_SOURCE).gzip);
    expect(o.bytes).toBe(Buffer.byteLength(o.files[0]!.code));
  });
});
