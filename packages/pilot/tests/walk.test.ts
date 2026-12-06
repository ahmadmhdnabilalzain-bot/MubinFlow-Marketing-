import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun } from "./kit";

describe("the driver", () => {
  it("takes a made-up client to a stop for a person", async () => {
    const folder = tempRun();
    const o = await openPilot({ folder, root: ROOT, session: scripted() });
    if (!o.ok) throw new Error(o.message);
    const stop = await drive(o.pilot, decisionsOf());
    const docs = await o.pilot.ports.store.list(CLIENT, "document");
    writeFileSync("/tmp/claude-0/s/312910889108/scratchpad/stop.json",
      JSON.stringify([stop, folder, docs.ok && docs.records.map((r) => `${
        r.record.envelope.artifact}@${r.record.envelope.version} ${
        r.record.envelope.status}`)], null, 1));
    await o.pilot.close();
    expect(stop.state).toBe("waiting");
  }, 120_000);
});
