import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { ROOT, decisionsOf, tempRun } from "./kit";
import { newWatch, slowly } from "./par-kit";


describe("the driver told to stop only at a person", () => {
  it("is not stopped by the count of runs", async () => {
    const counted = tempRun(), free = tempRun();
    const a = await openPilot({ folder: counted, root: ROOT, maxRuns: 2,
      session: slowly(newWatch(), 1) });
    const b = await openPilot({ folder: free, root: ROOT, maxRuns: 2,
      session: slowly(newWatch(), 1) });
    if (!a.ok || !b.ok) throw new Error("open");
    const s1 = await drive(a.pilot, decisionsOf());
    const s2 = await drive(b.pilot, decisionsOf(), { untilPerson: true });
    await a.pilot.close();
    await b.pilot.close();
    expect(s1.state).toBe("bound");
    expect(s2.state).toBe("waiting");
  }, 240_000);
});
