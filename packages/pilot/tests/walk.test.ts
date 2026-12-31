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
    await o.pilot.close();
    expect(stop.state).toBe("waiting");
    expect(stop.waiting.map((w) => w.artifact))
      .toContain("brand-guidelines");
    expect(stop.lines[0]).toContain("Waiting for the client's owner");
    expect(docs.ok && docs.records.length).toBeGreaterThan(3);
  }, 120_000);
});
