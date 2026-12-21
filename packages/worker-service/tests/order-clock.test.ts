import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src/records";
import { orderClockOf } from "../src/order-clock";

const put = (r: ReturnType<typeof memoryRecords>, step: string,
  began: string, more: object = {}) => r.put("website-order", "c1/o1",
  { step, since: began, began, ...more });
const at = (m: number) => new Date(Date.parse("2026-12-21T10:00:00Z")
  + m * 60_000).toISOString();

describe("the order clock behind the build bar", () => {
  it("is null with no open order", async () => {
    const r = memoryRecords();
    expect(await orderClockOf(r, "c1", at(0))).toBeNull();
    await put(r, "done", at(0), { done: true });
    expect(await orderClockOf(r, "c1", at(1))).toBeNull();
  });
  it("counts the concept steps as designing, with minutes left", async () => {
    const r = memoryRecords();
    await put(r, "website-concept", at(0));
    const a = await orderClockOf(r, "c1", at(3));
    expect(a).toEqual({ stage: "designing", waiting: false, left: 52,
      slower: false, lockedUntil: null });
  });
  it("moves down as time passes inside a step", async () => {
    const r = memoryRecords();
    await put(r, "website-design", at(0));
    const x = await orderClockOf(r, "c1", at(0));
    const y = await orderClockOf(r, "c1", at(6));
    expect(x!.left - y!.left).toBe(6);
    expect(x!.stage).toBe("building");
  });
  it("flags a step slower than expected, never below zero", async () => {
    const r = memoryRecords();
    await put(r, "website-build", at(0));
    const c = await orderClockOf(r, "c1", at(60));
    expect(c).toMatchObject({ slower: true, left: 0 });
  });
  it("waits on the client at a pick, build still ahead", async () => {
    const r = memoryRecords();
    await put(r, "pick", at(0));
    const c = await orderClockOf(r, "c1", at(500));
    expect(c).toEqual({ stage: "designing", waiting: true, left: 38,
      slower: false, lockedUntil: null });
  });
  it("is the build, waiting, at the final approval", async () => {
    const r = memoryRecords();
    await put(r, "approve", at(0));
    expect(await orderClockOf(r, "c1", at(9))).toEqual({
      stage: "building", waiting: true, left: 0, slower: false,
      lockedUntil: null });
  });
  it("leaves out the motion step of a static site (LEDGER 4lo, 4xm)",
    async () => {
      const r = memoryRecords();
      await put(r, "website-visuals", at(0), { ahead: ["website-design",
        "website-motion-choice", "website-build", "approve"] });
      const stat = await orderClockOf(r, "c1", at(0));
      const r2 = memoryRecords();
      await put(r2, "website-visuals", at(0));
      const full = await orderClockOf(r2, "c1", at(0));
      expect(full!.left - stat!.left).toBe(5);
    });
  it("says a picked concept waits on its lock, not on the build",
    async () => {
      const r = memoryRecords();
      await put(r, "pick-lock", at(0), { until: "2026-12-21T10:05:00Z" });
      const c = await orderClockOf(r, "c1", at(1));
      expect(c).toMatchObject({ stage: "designing", waiting: false,
        lockedUntil: "2026-12-21T10:05:00Z" });
      expect(c!.left).toBeGreaterThan(30);
    });
});
