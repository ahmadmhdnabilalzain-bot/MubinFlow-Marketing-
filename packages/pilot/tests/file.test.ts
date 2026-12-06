import { writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { Decisions, readDecisions } from "../src/decisions";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { ROOT, decisionsOf, scripted, tempRun } from "./kit";

const at = "2026-12-06T09:00:00+04:00";

describe("the decisions file", () => {
  it("refuses an unknown person and a repeated id", () => {
    const bad = { ...decisionsOf(), decisions: [
      { kind: "resume", id: "a", by: "nobody", at },
      { kind: "resume", id: "a", by: "owner", at }] };
    const r = Decisions.safeParse(bad);
    expect(r.success).toBe(false);
    const text = JSON.stringify(r.error?.issues);
    expect(text).toContain("not named under people");
    expect(text).toContain("used twice");
  });

  it("is read from the folder, and a bad file says what is wrong", () => {
    const folder = tempRun();
    writeFileSync(path.join(folder, "decisions.json"), "{}");
    const r = readDecisions(folder);
    expect(r.ok).toBe(false);
  });

  it("is the only source: a decision for another version waits", async () => {
    const folder = tempRun();
    const o = await openPilot({ folder, root: ROOT, session: scripted() });
    if (!o.ok) throw new Error(o.message);
    const s = await drive(o.pilot, decisionsOf({ decisions: [
      { kind: "approve-document", id: "x", by: "owner", at,
        artifact: "client-brief", version: 7 }] }));
    await o.pilot.close();
    expect(s.state).toBe("waiting");
    expect(s.lines.join("\n")).toContain(
      "The decision \"x\" on file cannot go in now: nothing waits for "
      + "client-brief version 7");
  }, 60_000);
});
