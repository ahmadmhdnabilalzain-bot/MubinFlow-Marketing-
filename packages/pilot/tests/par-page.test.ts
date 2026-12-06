import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { buildPage } from "../src/page";
import { besideGroups } from "../src/page-beside";
import { ROOT, decisionsOf, tempRun } from "./kit";
import { newWatch, slowly } from "./par-kit";

describe("what ran beside what", () => {
  it("groups runs where their times overlap", () => {
    const g = besideGroups([{ from: 0, to: 5 }, { from: 1, to: 3 },
      { from: 5, to: 6 }, { from: 6, to: 7 }, { from: 6.5, to: 8 }]);
    // runs that only touch at an instant did not run side by side
    expect(g.map((x) => x.length)).toEqual([2, 1, 2]);
  });
  it("shows on the page, with times", async () => {
    const folder = tempRun();
    const o = await openPilot({ folder, root: ROOT, parallel: 4,
      session: slowly(newWatch(), 60) });
    if (!o.ok) throw new Error(o.message);
    await drive(o.pilot, decisionsOf());
    await o.pilot.close();
    const p = await buildPage(folder);
    if (!p.ok) throw new Error(p.message);
    const html = readFileSync(p.file, "utf8");
    expect(html).toContain('id="beside"');
    expect(html).toMatch(/\d+ side by side/);
    expect(html).toContain("Started");
  }, 120_000);
});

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
