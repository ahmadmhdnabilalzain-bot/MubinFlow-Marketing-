import { beforeAll, describe, expect, it } from "vitest";
import { POSTS } from "@payroll/marketing-package-plan";
import { makeCost, makePlan, makeSpec, runSocialChain,
  type BarsOutput, type ChainRecord } from "../src";
import { pattern } from "./media";
import { world, writer } from "./world";

let w: ReturnType<typeof world>;
let rec: ChainRecord;

beforeAll(async () => {
  w = world({ client: pattern(5, ["pic", "reel", "car"]),
    rival: pattern(4, ["reel", "pic", "motion", "car"]) });
  const r = await runSocialChain(w.input, w.seams);
  if (!r.ok) throw new Error(r.stopped.reason);
  rec = r.record;
});

const topics = ["cots"];

describe("the plan, spec and price for each package", () => {
  it.each([["twice-a-week", 9], ["four-a-week", 17], ["daily", 30]] as const)
  ("%s: %i pieces, costed from their own cost lines", async (pkg, n) => {
    const input = { ...w.input, pkg };
    const p = await makePlan(rec.bars, topics, input, w.seams);
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.value.specs).toHaveLength(n);
    expect(p.value.specs).toHaveLength(POSTS[pkg]);
    const spec = makeSpec(p.value, w.seams);
    const { cost, price } = makeCost(p.value, w.seams);
    expect(spec.pieces).toHaveLength(n);
    expect(cost.pieces).toHaveLength(n);
    const sum = cost.pieces.reduce((t, c) => t + c.costAedMicros, 0);
    expect(price.costAedMicros).toBe(sum);
    expect(price.costAedMicros).toBeGreaterThan(0);
    expect(price).not.toHaveProperty("priceAed");
  });
});

describe("a plan that cannot go ahead", () => {
  it("stops when a kind it needs has nothing to compare with",
    async () => {
      const none: BarsOutput = { ...rec.bars, counts: {
        ...rec.bars.counts, motion: { client: 0, rivals: 0 } } };
      const wr = writer();
      const p = await makePlan(none, topics, w.input,
        { ...w.seams, writer: wr });
      expect(p).toMatchObject({ ok: false, stopped: true, step: "plan" });
      if (p.ok) return;
      expect(p.reason).toMatch(/no motion pieces in the study/);
      expect(wr.calls).toBe(0);
    });

  it("stops when the writer's beats are refused", async () => {
    const p = await makePlan(rec.bars, topics, w.input,
      { ...w.seams, writer: writer(true) });
    expect(p).toMatchObject({ ok: false, stopped: true, step: "plan" });
    if (p.ok) return;
    expect(p.reason).toMatch(/beats refused for/);
  });
});

describe("stories sold beside the package (4nm)", () => {
  it("adds them to the plan and their cost to the month", async () => {
    const base = await makePlan(rec.bars, topics, w.input, w.seams);
    const more = await makePlan(rec.bars, topics,
      { ...w.input, stories: 4 }, w.seams);
    if (!base.ok || !more.ok) throw new Error("plan stopped");
    expect(more.value.specs).toHaveLength(POSTS[w.input.pkg] + 4);
    expect(more.value.specs.filter((s) => s.kind === "story"))
      .toHaveLength(4);
    expect(makeCost(more.value, w.seams).price.costAedMicros)
      .toBeGreaterThan(makeCost(base.value, w.seams).price.costAedMicros);
  });

  it("holds the package's own count at its size", async () => {
    const p = await makePlan(rec.bars, topics, { ...w.input, stories: 2 },
      w.seams);
    if (!p.ok) throw new Error("plan stopped");
    expect(p.value.specs.filter((s) => s.kind !== "story"))
      .toHaveLength(POSTS[w.input.pkg]);
  });
});
