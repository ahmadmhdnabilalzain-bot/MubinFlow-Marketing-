// A silent hold is asked again by the order's clock: 10 minutes, 1 hour,
// then every 6 hours from the first silence. Times missed while nothing
// ran are one asking, not one at each tick that follows.
import { describe, expect, it } from "vitest";
import { carried } from "../src/order-held";
import type { OrderRecord } from "../src/order-kind";

const SINCE = Date.parse("2026-12-21T08:00:00.000Z");
const hours = (h: number) => new Date(SINCE + h * 3_600_000).toISOString();

/** The hours of `ticks` at which the hold was asked again. */
async function asked(ticks: number[]) {
  const e = { host: { ports: { store: {
    get: async () => ({ ok: false, code: "not-found" }) } } } } as never;
  const rec: Pick<OrderRecord, "held"> = { held: [{ alarm: "a1",
    matter: "build-match:silent:1", clock: true, since: hours(0),
    tries: 0 }] };
  const at: number[] = [];
  for (const h of ticks) {
    await carried(e, "demo-bakery", rec, hours(h),
      async () => at.push(h), async () => {});
  }
  return at;
}

describe("a silent hold on the order's clock", () => {
  it("is asked at 10 minutes, 1 hour, then every 6 hours", async () => {
    const every10 = Array.from({ length: 13 * 6 + 1 }, (_x, i) => i / 6);
    expect(await asked(every10)).toEqual([1 / 6, 1, 6, 12]);
  });
  it("asks once for all the times missed in a gap", async () => {
    expect(await asked([24, 25, 26, 27, 29, 30, 31]))
      .toEqual([24, 30]);
  });
});
