import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { buildPage } from "../src/page";
import { ROOT, answerAll, decisionsOf, scripted, tempRun } from "./kit";

describe("the page", () => {
  it("shows every part, as written", async () => {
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
    const html = readFileSync(p.file, "utf8");
    for (const part of ["Stops for a person", "Documents",
      "What each agent did", "Renders", "Totals",
      "Pack files read", "What was sent", "What came back",
      "Reviewed by", "Signed off", "Sam Owner", "Attempt 1",
      "Cost of the runs", "Decisions entered",
      "The agency's recommendation", "The seven assessments",
      "The reviewers' positions", "The signer's decision",
      "Department position: agreed."]) {
      expect(html, part).toContain(part);
    }
    // what an agent wrote is there word for word, escaped only
    expect(html).toContain("Dubai Health Authority facility licence");
    expect(html).not.toMatch(/<script/);
  }, 120_000);
});
