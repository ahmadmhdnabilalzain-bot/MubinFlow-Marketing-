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
    // the logo brief cites the client brief: both are handed over, the
    // cited one first, for a document cites only what is on file
    const before = ["client-brief", "logo-brief"];
    for (const name of before) {
      const f = loadFixture(name) as { envelope: object; body: object };
      const { clientApproval: _c, release: _r, signOff: _s, approval: _a,
        ...env } = f.envelope as Record<string, unknown>;
      writeFileSync(path.join(folder, `${name}.json`), JSON.stringify(
        { envelope: { ...env, status: "draft" }, body: f.body }));
    }
    const o = await openPilot({ folder, root: ROOT, session: scripted() });
    if (!o.ok) throw new Error(o.message);
    const d = decisionsOf({ documents:
      before.map((n) => ({ path: `${n}.json` })) });
    const s = await drive(o.pilot, d);
    expect(s.state).toBe("waiting");
    const l = await o.pilot.ports.store.list(CLIENT, "document", (x) =>
      x.envelope.artifact === "logo-brief");
    expect(l.ok && l.records.length).toBe(1);
    await o.pilot.close();
  }, 60_000);
});
