import { describe, expect, it } from "vitest";
import { buildPlan, checkStack, LIMITS, type LayerSpec, type StackSpec }
  from "../src/index";

const img = { width: 10, height: 10 } as never;
const L = (id: string, extra: Partial<LayerSpec> = {}): LayerSpec =>
  ({ id, source: { kind: "image", image: img }, ...extra });
const S = (layers: LayerSpec[], extra: Partial<StackSpec> = {}):
StackSpec => ({ width: 64, height: 36, layers, ...extra });

describe("ordered layers", () => {
  it("composites bottom to top, then presents", () => {
    const p = buildPlan(S([L("a"), L("b"), L("c")]));
    const order = p.steps.filter((s) => s.op === "composite")
      .map((s) => (s as { layer: number }).layer);
    expect(order).toEqual([0, 1, 2]);
    expect(p.steps[0]).toEqual({ op: "clear", write: "A0" });
    expect(p.steps.at(-1)).toMatchObject({ op: "present" });
  });
  it("skips a hidden layer", () => {
    const p = buildPlan(S([L("a"), L("b", { visible: false }), L("c")]));
    const order = p.steps.filter((s) => s.op === "layer")
      .map((s) => (s as { layer: number }).layer);
    expect(order).toEqual([0, 2]);
  });
});

describe("per-layer effect passes in ping-pong buffers", () => {
  const spec = S([L("a", { effects: [{ id: "grayscale" },
    { id: "blur" }, { id: "invert" }] })]);
  const p = buildPlan(spec);
  const fx = p.steps.filter((s) => s.op === "effect") as
    { read: string; write: string; pass: number }[];
  it("runs one pass per effect and each pass of a multi-pass one", () => {
    expect(fx.map((s) => s.pass)).toEqual([0, 0, 1, 0]);
  });
  it("never reads and writes the same buffer, and chains them", () => {
    for (const s of fx) expect(s.read).not.toBe(s.write);
    fx.slice(1).forEach((s, i) => expect(s.read).toBe(fx[i]!.write));
  });
  it("composites the buffer the last pass wrote", () => {
    const c = p.steps.find((s) => s.op === "composite") as
      { top: string };
    expect(c.top).toBe(fx.at(-1)!.write);
  });
  it("needs four buffers however many layers and effects", () => {
    const many = S(Array.from({ length: 12 }, (_, i) =>
      L(`l${i}`, { effects: [{ id: "invert" }, { id: "blur" }] })));
    const used = new Set<string>();
    for (const s of buildPlan(many).steps) for (const k of
      ["read", "write", "top"] as const) {
      const v = (s as Record<string, unknown>)[k];
      if (typeof v === "string") used.add(v);
    }
    expect([...used].sort()).toEqual(["A0", "A1", "L0", "L1"]);
  });
  it("alternates the running composite between A0 and A1", () => {
    const q = buildPlan(S([L("a"), L("b"), L("c")]));
    const comps = q.steps.filter((s) => s.op === "composite") as
      { read: string; write: string }[];
    expect(comps.map((c) => c.write)).toEqual(["A1", "A0", "A1"]);
    expect(q.final).toBe("A1");
  });
});

describe("limits refuse with a reason", () => {
  it("accepts a sound stack", () => {
    expect(checkStack(S([L("a"), L("b", { blend: "multiply",
      opacity: 0.4 })]))).toEqual({ ok: true });
  });
  const bad = (spec: StackSpec) => {
    const v = checkStack(spec);
    return v.ok ? "" : v.reason;
  };
  it("names what is wrong", () => {
    expect(bad(S([]))).toMatch(/no layers/);
    expect(bad(S([L("a"), L("a")]))).toMatch(/two layers/);
    expect(bad(S(Array.from({ length: LIMITS.layers + 1 },
      (_, i) => L(`l${i}`))))).toMatch(/at most 16/);
    expect(bad(S([L("a")], { width: 5000 }))).toMatch(/4096/);
    expect(bad(S([L("a", { blend: "glow" as never })])))
      .toMatch(/blend "glow"/);
    expect(bad(S([L("a", { opacity: 2 })]))).toMatch(/opacity/);
    expect(bad(S([L("a", { effects: [{ id: "nope" }] })])))
      .toMatch(/no effect "nope"/);
    expect(bad(S([L("a", { effects: [{ id: "invert",
      params: { amount: 9 } }] })]))).toMatch(/outside 0 to 1/);
    expect(bad(S([L("a", { sizing: { scale: -1 } })]))).toMatch(/scale/);
    expect(bad(S([L("a")], { background: "navy" })))
      .toMatch(/background/);
    expect(bad(S([{ id: "s", source: { kind: "solid",
      colour: "red" } }]))).toMatch(/hex colour/);
  });
  it("checks the colour of a solid used as a mask", () => {
    expect(bad(S([L("a", { mask: { source: { kind: "solid",
      colour: "red" } } })]))).toMatch(/mask.*hex colour/);
    expect(bad(S([L("a", { mask: { source: { kind: "solid",
      colour: "#fff" } } })]))).toBe("");
  });
  it("refuses text that cannot be drawn", () => {
    const t = (size: unknown, weight?: unknown) => bad(S([{ id: "t",
      source: { kind: "text", text: "دبي", size, weight } as never }]));
    for (const size of [0, -4, Number.NaN, Infinity, 5000, "big"])
      expect(t(size)).toMatch(/text size/);
    expect(t(96, 0)).toMatch(/text weight/);
    expect(t(96, 1200)).toMatch(/text weight/);
    expect(t(96, 700)).toBe("");
    expect(t(undefined)).toBe("");
    expect(bad(S([{ id: "t", source: { kind: "text",
      text: "x".repeat(2001) } }]))).toMatch(/2000/);
  });
  it("does not throw on a malformed sizing", () => {
    expect(bad(S([L("a", { sizing: { offset: "ab" as never } })])))
      .toMatch(/offset/);
    expect(bad(S([L("a", { sizing: { offset: null as never } })])))
      .toMatch(/offset/);
  });
  it("refuses a pile of effects", () => {
    const nine = Array.from({ length: 9 }, () => ({ id: "invert" }));
    expect(bad(S([L("a", { effects: nine })]))).toMatch(/at most 8/);
    const heavy = Array.from({ length: 16 }, (_, i) => L(`l${i}`,
      { effects: Array.from({ length: 8 }, () => ({ id: "blur" })) }));
    expect(bad(S(heavy))).toMatch(/passes; at most 64/);
  });
});
