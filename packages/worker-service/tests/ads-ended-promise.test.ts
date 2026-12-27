// A line that promises a next step is written only with that step's job.
// One platform running and the other's days over: nothing plans the other
// by itself, so the client is told the team does, once, with its row.
import { describe, expect, it } from "vitest";
import { StartRefused } from "../src/ads-ports";
import { at, own, rig } from "./ads-kit";

describe("one platform runs and the other's days are over", () => {
  it("promises no ask that never comes", async () => {
    const r = rig();
    r.ports.writers.tiktok!.start = async () => {
      throw new StartRefused("ended", "the last day has passed");
    };
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(at(0));
    for (const id of Object.keys((await r.state()).creatives)) {
      await r.yes(id);
    }
    await r.tick(at(1));
    await r.yesMoney(at(2));
    for (let h = 2; h <= 10 * 24; h += 6) await r.tick(at(h));
    const said = (await r.msgs()).map((m) => m.en);
    expect(said.filter((m) => m.includes("approve the sum again")))
      .toEqual([]);
    expect(said.filter((m) => m.includes("team is planning")))
      .toHaveLength(1);
    const rows = (await r.records.list<{ status: string }>("senior-queue"))
      .filter((x) => x.key.endsWith("ads-tiktok/ended")
        && x.value.status === "open");
    expect(rows).toHaveLength(1);
  });
});
