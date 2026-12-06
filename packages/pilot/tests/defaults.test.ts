import { describe, expect, it } from "vitest";
import { openPilot } from "../src/host";
import { ROOT, tempRun } from "./kit";

describe("the default adapters", () => {
  it("are the studio's media and the frame viewer; false is off",
    async () => {
      const on = await openPilot({ folder: tempRun(), root: ROOT });
      if (!on.ok) throw new Error(on.message);
      const g = await on.pilot.ports.media.generate("demo-bakery",
        {} as never);
      expect(g.ok ? "" : g.message).toContain("not made on the studio");
      await on.pilot.close();
      const off = await openPilot({ folder: tempRun(), root: ROOT,
        media: false, viewer: false });
      if (!off.ok) throw new Error(off.message);
      const h = await off.pilot.ports.media.generate("demo-bakery",
        {} as never);
      expect(h.ok ? "" : h.message).not.toContain("on the studio");
      await off.pilot.close();
    }, 30_000);
});
