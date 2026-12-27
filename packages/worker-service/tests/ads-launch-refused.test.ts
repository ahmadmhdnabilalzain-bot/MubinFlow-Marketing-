// A paid order the spend gate refuses at launch has a team row every day,
// which closes when it starts. Stand-ins only.
import { describe, expect, it } from "vitest";
import { at, own, rig } from "./ads-kit";

describe("a launch the gate refuses", () => {
  it("has a row every day for 40, then starts and closes it", async () => {
    const r = rig();
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(at(0));
    for (const id of Object.keys((await r.state()).creatives)) {
      await r.yes(id);
    }
    await r.tick(at(1));
    r.st.pay = false;
    await r.yesMoney(at(2));
    const rows = async () => (await r.records.list<{ status: string }>(
      "senior-queue")).filter((x) => x.key.endsWith("/ads-launch")
      && x.value.status === "open");
    for (let h = 2; h <= 40 * 24; h += 24) {
      await r.tick(at(h));
      expect(await rows(), `hour ${h}`).toHaveLength(1);
    }
    r.st.pay = true;
    await r.tick(at(41 * 24));
    expect((await r.state()).step).toBe("running");
    expect(await rows()).toEqual([]);
  });
});
