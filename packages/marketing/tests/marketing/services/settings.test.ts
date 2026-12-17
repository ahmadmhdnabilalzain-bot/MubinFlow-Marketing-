import { describe, expect, it } from "vitest";
import { marketingStoredSettings } from "../../../src/marketing";
import { fx, rig } from "./kit";

describe("stored operator settings", () => {
  it("reads the highest version, else the fallback", async () => {
    const r = await rig();
    const fallback = await r.settings();
    const read = marketingStoredSettings(r.host.ports.store, "operator",
      fallback);
    expect(await read()).toEqual(fallback);
    const rec = (version: number, batchMax: number) => {
      const { client: _c, ...x } = fx("operator-settings-record");
      return { ...x, version, settings: { ...fallback, batchMax } };
    };
    await r.host.ports.store.create("operator", "operator-settings" as never,
      rec(1, 3));
    await r.host.ports.store.create("operator", "operator-settings" as never,
      rec(2, 4));
    expect((await read()).batchMax).toBe(4);
    expect(await read()).not.toHaveProperty("multiplier");
  });
});
