// FIX-ADS-DECISIONS a and b (the lead's rulings): closing an order
// pauses every campaign still live on it, reads it a last time and
// tells the client; Google joins the platforms the run stops early
// because its daily budgets can overspend. Recorded doors only (4uo).
import { describe, expect, it } from "vitest";
import { adsCloseJobs } from "../src/ads-close";
import { queuedMessages } from "../src/client-messages";
import { C, ORDER } from "./ads-kit";
import { day, running } from "./ads-decisions-kit";

describe("ruling a: closing an order", () => {
  it("pauses what is live, reads it a last time, tells the client",
    async () => {
      const r = await running();
      r.t.spend = () => 40;
      await r.run(day(1));
      r.calls.length = 0;
      r.t.spend = () => 55;
      await r.close();
      const ran = await adsCloseJobs(r.e, r.ports, C, day(2));
      expect(ran).toEqual([{ job: `ads-close:${ORDER}`, slot: "closed",
        state: "done" }]);
      expect(r.paused()).toEqual(["pause:meta:meta-c1",
        "pause:tiktok:tiktok-c1"]);
      const meta = (await r.rs())!.days.meta!;
      expect(meta["2026-12-03"]).toBe(55);
      const told = (await queuedMessages(r.records, C)).filter((m) =>
        m.key === `ads/${ORDER}/closed`);
      expect(told).toHaveLength(1);
    });
  it("does not pause again what the run already paused", async () => {
    const r = await running(["meta", "tiktok"]);
    r.t.spend = (x, d) => x === "meta" && d === "2026-12-01" ? 6000 : 0;
    await r.run(day(1));
    expect(r.paused()).toEqual(["pause:meta:meta-c1"]);
    r.calls.length = 0;
    await r.close();
    await adsCloseJobs(r.e, r.ports, C, day(2));
    expect(r.paused()).toEqual(["pause:tiktok:tiktok-c1"]);
  });
  it("a read that fails after the pause is not a second pause", async () => {
    const r = await running();
    await r.run(day(1));
    r.calls.length = 0;
    await r.close();
    r.t.fail.add("meta");
    const first = await adsCloseJobs(r.e, r.ports, C, day(2));
    expect(first[0]!.state).toBe("retrying");
    expect(r.paused()).toHaveLength(2);
    r.t.fail.clear();
    r.calls.length = 0;
    const next = await adsCloseJobs(r.e, r.ports, C, day(2));
    expect(next[0]!.state).toBe("done");
    expect(r.paused()).toEqual([]);
    expect(r.calls.filter((l) => l.startsWith("spend:meta")).length)
      .toBeGreaterThan(0);
    expect(await adsCloseJobs(r.e, r.ports, C, day(2))).toEqual([]);
  });
});

describe("ruling b: Google cannot hold a total", () => {
  it("is paused a day early, when one more day could pass the total",
    async () => {
      const r = await running(["meta", "google"]);
      r.t.spend = (x) => x === "google" ? 232 : 0;
      await r.run(day(23));
      expect(r.paused()).toEqual([]);
      await r.run(day(24));
      expect(r.paused()).toEqual(["pause:google:google-c1"]);
      const said = (await r.msgs()).find((m) => m.en.includes("cannot hold"));
      expect(said?.en).toContain("Google");
    });
});
