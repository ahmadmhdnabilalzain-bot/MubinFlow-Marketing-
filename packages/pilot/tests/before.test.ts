import { writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun } from "./kit";

describe("documents that exist before the run", () => {
  it("are stored once, from the file the decisions name", async () => {
    const folder = tempRun();
    const f = loadFixture("logo-brief") as { envelope: object; body: object };
    const { clientApproval: _c, release: _r, signOff: _s, approval: _a,
      ...env } = f.envelope as Record<string, unknown>;
    writeFileSync(path.join(folder, "logo-brief.json"), JSON.stringify(
      { envelope: { ...env, status: "draft" }, body: f.body }));
    const o = await openPilot({ folder, root: ROOT, session: scripted() });
    if (!o.ok) throw new Error(o.message);
    const d = decisionsOf({ documents: [{ path: "logo-brief.json" }] });
    const s = await drive(o.pilot, d);
    expect(s.state).toBe("waiting");
    const l = await o.pilot.ports.store.list(CLIENT, "document", (x) =>
      x.envelope.artifact === "logo-brief");
    expect(l.ok && l.records.length).toBe(1);
    await o.pilot.close();
  }, 60_000);
});
