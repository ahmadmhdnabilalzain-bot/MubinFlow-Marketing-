// A legal must the client has none of holds the real walk (5dq): no work
// is made while our team's row waits, and it goes on once answered.
import { describe, expect, it } from "vitest";
import { marketingAskAnswer, marketingAsks, marketingLegalRows,
  marketingReadView } from "../../../src/marketing";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

const signed = (licence: string) => ({ client: CLIENT, order: "o-1",
  floor: { licence: { value: licence } } });
const AT = "2026-12-06T08:00:00.000Z";

describe("the walk and a legal must", () => {
  it("makes nothing while the row waits, then goes on", async () => {
    const r = await m2aRig();
    expect(await marketingLegalRows(r.ports.store, signed("We have none."),
      AT)).toBe(true);
    const walk = () => r.make().runClient({ client: CLIENT,
      period: PERIOD });
    const held = await walk();
    expect(held.ok && held.walk.ran).toEqual([]);
    const view = await marketingReadView(r.ports, r.ports.store, CLIENT,
      PERIOD);
    expect(view.ok && view.view.legalWaits).toEqual(["licence"]);
    const row = (await marketingAsks(r.ports.store, CLIENT))
      .find((a) => a.words.includes("licence"))!;
    expect(await marketingAskAnswer(r.ports.store, CLIENT, row.id,
      "Licence seen.")).toBe(true);
    const after = await walk();
    expect(after.ok && after.walk.ran.length).toBeGreaterThan(0);
  }, 120_000);

  it("closes the row when the client gives the licence later", async () => {
    const r = await m2aRig();
    await marketingLegalRows(r.ports.store, signed("None."), AT);
    await marketingLegalRows(r.ports.store, signed("DED 4432"), AT);
    expect(await marketingAsks(r.ports.store, CLIENT)).toEqual([]);
  });
});
