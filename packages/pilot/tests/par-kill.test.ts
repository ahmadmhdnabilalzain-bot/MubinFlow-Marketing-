import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { ROOT, decisionsOf, scripted, tempRun, pinnedClock }
  from "./kit";
import { answerHeld, ranOnce, running } from "./held-kit";
import { summary } from "./par-kit";

const open = async (folder: string) => {
  const o = await openPilot({ folder, root: ROOT,
    clock: pinnedClock(), parallel: 4,
    session: scripted() });
  if (!o.ok) throw new Error(o.message);
  return o.pilot;
};

describe("a kill in the middle of four", () => {
  it("is resumed and ends where an unbroken run ends", async () => {
    const base = await open(tempRun());
    await drive(base, decisionsOf());
    const want = await summary(base);
    await base.close();
    // the earliest batches hold one step; a later start falls in a
    // batch of several, so the first start that leaves two running
    let used = 0;
    for (const at of [8, 7, 6, 5, 4, 3]) {
      const dir = tempRun();
      const child = spawnSync("node", ["--import", "tsx", path.join(
        import.meta.dirname, "par-child.ts"), dir, String(at)],
      { cwd: ROOT, encoding: "utf8", timeout: 100_000 });
      if (child.signal !== "SIGKILL") continue;
      const p = await open(dir);
      const were = await running(p);
      if (were.length < 2) { await p.close(); continue; }
      used = at;
      await drive(p, decisionsOf());
      const held = await answerHeld(p, were);
      const stop = await drive(p, decisionsOf());
      await ranOnce(p, held);
      const got = await summary(p);
      await p.close();
      expect(stop.state).toBe("waiting");
      expect(got.documents).toEqual(want.documents);
      expect(got.tasks).toEqual(want.tasks);
      expect(got.auditIntact).toContain("true");
      break;
    }
    expect(used).toBeGreaterThan(0);
  }, 400_000);
});
