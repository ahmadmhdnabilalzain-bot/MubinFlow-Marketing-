// A campaign's total cap is for its whole life, not one period.
import { describe, expect, it } from "vitest";
import {
  syncCompare, syncPauseClass,
} from "../../../src/marketing/services/sync-spend";
import { fx } from "../kit";
import { addCampaign, syncRig } from "./sync-kit";

describe("a campaign's total over two periods", () => {
  it("pauses when the periods together pass it", async () => {
    const r = await syncRig();
    const c = await addCampaign(r, "100.00");
    const compare = async (period: string, day: string) => {
      const w = await r.host.ports.store.create(r.client, "spend-entry",
        fx("spend-entry", r.client, { campaign: c.id, period, day,
          reported: { value: "60.00", currency: "AED" }, aed: "60.00",
          platform: "meta-ads" }) as never);
      if (!w.ok) throw new Error(w.message);
      return syncCompare(r.host.ports as never, syncPauseClass(), "0.00",
        r.client, period, undefined);
    };
    const first = await compare("2026-12-01-31d", "2026-12-20");
    expect(first?.overTotal).toEqual([]);
    const next = await compare("2027-01-01-31d", "2027-01-20");
    expect(next?.overTotal).toEqual([c.id]);
    expect(next?.paused).toEqual([c.id]);
  });
});
