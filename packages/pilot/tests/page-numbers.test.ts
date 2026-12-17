// The run report shows figures the way a reader reads them: grouped,
// two places at most, never a raw float such as 4816.000000000001.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { buildPage } from "../src/page";
import { fig } from "../src/page-html";
import { ROOT, answerAll, decisionsOf, scripted, tempRun } from "./kit";

describe("the run report's numbers", () => {
  it("fig rounds a float and groups thousands", () => {
    expect(fig(4816.000000000001)).toBe("4,816");
    expect(fig(582.4000000000001)).toBe("582.4");
    expect(fig(0.1 + 0.2)).toBe("0.3");
    expect(fig(null)).toBe("");
  });
  it("the built page holds no raw float", async () => {
    const folder = tempRun();
    const o = await openPilot({ folder, root: ROOT, session: scripted() });
    if (!o.ok) throw new Error(o.message);
    let have = decisionsOf().decisions;
    for (let i = 0; i < 4; i += 1) {
      const s = await drive(o.pilot, decisionsOf({ decisions: have }));
      have = answerAll(s.waiting, have);
    }
    await o.pilot.close();
    const p = await buildPage(folder);
    if (!p.ok) throw new Error(p.message);
    const html = readFileSync(p.file, "utf8")
      .replace(/\d{4}-\d{2}-\d{2}T[\d:.]+Z/g, "");
    expect(html.match(/\d+\.\d{6,}/g) ?? []).toEqual([]);
  }, 120_000);
});
