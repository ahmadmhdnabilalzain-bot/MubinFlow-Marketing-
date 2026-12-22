// LEDGER 4me: with no passing gate record the client reads the English in
// the Arabic's place. The gate list is emptied here; the served case is
// in scheduler.test.ts and live-auto.test.ts.
import { describe, expect, it, vi } from "vitest";
import { liveNotice } from "../src";
import { DAY, scheduler, site, world } from "./sched-kit";

vi.mock("../../../org/client-arabic/gated.json",
  () => ({ default: { gated: [] } }));

const ARABIC = /[\u0600-\u06FF]/;

describe("4me: a group with no gate record is held in English", () => {
  it("the live and waiting notices", () => {
    for (const kind of ["live", "waiting"] as const) {
      const n = liveNotice(kind, "demobakery.example");
      expect(n.ar).toBe(n.en);
      expect(n.ar).not.toMatch(ARABIC);
    }
  });

  it("the follow-up reminder the scheduler sends", async () => {
    const live = site();
    await live.start();
    const w = await world("none-yet");
    const s = scheduler(w, live.http);
    w.jump(31 * DAY);
    await s.run();
    await live.stop();
    expect(s.channel.sent).toHaveLength(1);
    expect(s.channel.sent[0]?.ar).toBe(s.channel.sent[0]?.en);
    expect(s.channel.sent[0]?.ar).not.toMatch(ARABIC);
  });
});
