import { describe, expect, it } from "vitest";
import { createBreakpoints, createHub } from "../src";
import type { BreakpointsSpec } from "../src";
import { envOf, rec } from "./helpers";

const spec: BreakpointsSpec = { kind: "breakpoints",
  base: { scale: 0.8, columns: 1 },
  rules: [
    { name: "desktop", minWidth: 1024, params: { scale: 1.2, columns: 3 } },
    { name: "tablet", minWidth: 640, params: { columns: 2 } }] };

describe("breakpoints", () => {
  it("applies the base on a phone and layers rules mobile first", () => {
    const t = rec();
    const b = createBreakpoints(t, spec, envOf({ width: 390 }));
    expect(t.v).toEqual({ scale: 0.8, columns: 1 });
    expect(b.active).toBeNull();
    b.resize(700);
    expect(t.v).toEqual({ scale: 0.8, columns: 2 });
    expect(b.active).toBe("tablet");
    b.resize(1440);
    expect(t.v).toEqual({ scale: 1.2, columns: 3 });
    expect(b.active).toBe("desktop");
  });

  it("writes nothing while the width stays inside one band", () => {
    const t = rec();
    const b = createBreakpoints(t, spec, envOf({ width: 1100 }));
    const n = t.n;
    b.resize(1200); b.resize(1900);
    expect(t.n).toBe(n);
  });

  it("the hub re-applies on a width change and going back resets", () => {
    const t = rec(), hub = createHub(t, { width: 1440 });
    hub.add(spec);
    expect(t.v["columns"]).toBe(3);
    hub.setEnv({ width: 390 });
    expect(t.v).toEqual({ scale: 0.8, columns: 1 });
  });

  it("an empty rule list is refused", () => {
    expect(() => createHub(rec()).add({ ...spec, rules: [] }))
      .toThrow(/no breakpoint rule/);
  });
});
