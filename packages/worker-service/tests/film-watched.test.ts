// A service-made film nobody watched is held; our team's "watched, goes
// on" lets it follow the client's ordinary road, silence included.
import { describe, expect, it } from "vitest";
import { DUE, filmWorld } from "./film-watched-kit";

const DAY1 = "2026-12-07T09:00:00.000Z";
const AFTER = "2026-12-12T16:00:00.000Z";
const DAY30 = "2027-01-06T09:00:00.000Z";

async function held(slot?: string) {
  const w = await filmWorld();
  await w.post();
  if (slot) await w.spelt(slot);
  await w.shown();
  await w.pass(DAY1);
  return w;
}

describe("a silent client and a film our team watched", () => {
  it.each(["rim_202702_002", "rim-202702-002"])(
    "sends it once, at its date (slot %s)", async (slot) => {
      const w = await held(slot);
      expect((await w.open()).allowedBy.by).toBe("awaiting");
      expect(await w.answer("goes-on")).toBe("ok");
      await w.pass("2026-12-12T12:00:00.000Z");
      expect(await w.sent()).toBe(0);
      await w.pass(AFTER);
      await w.pass("2026-12-13T09:00:00.000Z");
      expect(await w.sent()).toBe(1);
      expect(await w.items()).toEqual([]);
    });
});

describe("a silent client and a film nobody watched", () => {
  it.each(["rim_202702_002", "rim-202702-002"])(
    "is never sent, one item on day 1 and day 30 (%s)", async (slot) => {
      const w = await held(slot);
      expect(await w.items()).toHaveLength(1);
      await w.pass(AFTER);
      await w.pass(DAY30);
      expect(await w.sent()).toBe(0);
      expect(await w.items()).toHaveLength(1);
    });
});
