// Review of the one road for starts and pauses: two runs at once. The
// runner and the worker both run the ads jobs, so a hold can be set
// while a start is on its way to the platform.
import { describe, expect, it } from "vitest";
import { adsRunJobs } from "../src/ads-run";
import { settle, switches, want } from "../src/ads-switch";
import { at, C, ORDER } from "./ads-kit";
import { approved, world } from "./ads-switch-kit";

/** Another run's crisis pause of the campaign, start to finish. */
async function crisis(w: ReturnType<typeof world>, id: string) {
  await want(w.e, C, ORDER, id, (s) => { s.holds.crisis ??= at(4); });
  await settle(w.e, w.ports, C, ORDER, id, at(4));
}

describe("a pause made while a start is on its way", () => {
  it("is kept, and the campaign ends paused", async () => {
    const w = world(["meta"]);
    await approved(w, ["meta"]);
    const start = w.ports.writers.meta!.start;
    w.ports.writers.meta!.start = async (...a) => {
      await crisis(w, a[2].campaignId);
      await start(...a);
    };
    await w.tick(at(4));
    const [sw] = await switches(w.e.records, C, ORDER);
    expect(sw!.holds.crisis).toBeDefined();
    expect(w.state.get(sw!.built.campaignId)).toBe("paused");
  });
  it("stops a start not yet sent", async () => {
    const w = world(["meta"]);
    await approved(w, ["meta"]);
    const status = w.ports.run.status!;
    let once = false;
    w.ports.run.status = async (...a) => {
      const seen = await status(...a);
      if (!once) { once = true; await crisis(w, a[3]); }
      return seen;
    };
    await w.tick(at(4));
    const [sw] = await switches(w.e.records, C, ORDER);
    expect(sw!.holds.crisis).toBeDefined();
    expect(w.state.get(sw!.built.campaignId)).toBe("paused");
  });
});

describe("a campaign given a daily budget only", () => {
  // Meta may spend up to 25% above a daily budget on a day
  // (developers.facebook.com/docs/marketing-api/bidding/overview/budgets)
  it.each(["meta", "tiktok", "x"] as const)("%s is stopped before "
    + "one more day could pass the approved total", async (x) => {
    const w = world([x]);
    const build = w.ports.writers[x]!.build;
    w.ports.writers[x]!.build = async (...a) => {
      const made = await build(...a);
      return made.ok ? { ...made, built: { ...made.built,
        dailyOnly: true } } : made;
    };
    const total = await approved(w, [x]);
    await w.tick(at(4));
    const [sw] = await switches(w.e.records, C, ORDER);
    const id = sw!.built.campaignId, day = sw!.built.dailyAed;
    const days = Math.round(total / day);
    for (let n = 0; n < days - 1; n += 1) {
      const d = new Date(Date.parse("2026-12-02") + n * 864e5)
        .toISOString().slice(0, 10);
      w.spent.set(`${id}/${d}`, n === 0 ? day * 1.25 : day);
    }
    await adsRunJobs(w.e, w.ports, C, at(24 * (days - 1) + 4), true);
    expect(w.state.get(id)).toBe("paused");
  });
});
