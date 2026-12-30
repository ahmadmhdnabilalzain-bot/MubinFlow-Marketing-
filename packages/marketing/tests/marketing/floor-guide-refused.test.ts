// A refused key or a held door is no failed call: the floor run stops at
// the first one, held, with nothing asked again. A plain failed call still
// takes from the run's failure budget and is asked again.
import { describe, expect, it } from "vitest";
import {
  marketingFloorGuidelines,
} from "../../src/marketing/services/floor-guide";
import { checkerOn, floorRoot, rulerOn, writerOn } from "./floor-guide-kit";

const run = async (e: Error) => {
  const writer = writerOn(() => e);
  const out = await marketingFloorGuidelines({ ruler: rulerOn(),
    root: floorRoot(), writer, checker: checkerOn(() => e),
    now: () => "2026-12-17T08:00:00Z" });
  return { out, asked: writer.calls.length };
};

describe("a floor run whose seat is shut to us", () => {
  it.each([{ account: true }, { held: { matter: "answer floor" } }])(
    "stops at once (%j)", async (mark) => {
      const r = await run(Object.assign(new Error("shut to us"), mark));
      expect(r.asked).toBe(1);
      expect(r.out).toMatchObject({ status: "held" });
      expect(JSON.stringify(r.out)).toContain("shut to us");
    });
  it("asks a plain failed call again, on the budget", async () => {
    const r = await run(new Error("503 busy"));
    expect(r.asked).toBeGreaterThan(1);
    expect(r.out).toMatchObject({ status: "held" });
  });
});
