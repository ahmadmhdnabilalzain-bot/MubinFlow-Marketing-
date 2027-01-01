import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { answerHeld, ranOnce, running } from "./held-kit";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun, pinnedClock }
  from "./kit";

const names = async (folder: string) => {
  const o = await openPilot({ folder, root: ROOT,
    clock: pinnedClock(), session: scripted() });
  if (!o.ok) throw new Error(o.message);
  const l = await o.pilot.ports.store.list(CLIENT, "document");
  const t = await o.pilot.ports.store.list(CLIENT, "task");
  const out = { docs: l.ok ? l.records.map((r) => `${
    r.record.envelope.artifact}@${r.record.envelope.version} ${
    r.record.envelope.status}`).sort() : [],
  tasks: t.ok ? t.records.map((r) => r.record.state).sort() : [] };
  await o.pilot.close();
  return out;
};

describe("a run killed and started again", () => {
  it("ends where a run that was not killed ends", async () => {
    const whole = tempRun();
    const a = await openPilot({ folder: whole, root: ROOT,
      clock: pinnedClock(),
      session: scripted() });
    if (!a.ok) throw new Error(a.message);
    await drive(a.pilot, decisionsOf());
    await a.pilot.close();

    const cut = tempRun();
    const child = spawnSync("node", ["--import", "tsx", path.join(
      import.meta.dirname, "child.ts"), cut, "3"], { cwd: ROOT,
      encoding: "utf8", timeout: 100_000 });
    expect(child.signal).toBe("SIGKILL");
    const mid = await names(cut);
    expect(mid.tasks).toContain("running");

    const b = await openPilot({ folder: cut, root: ROOT,
      clock: pinnedClock(),
      session: scripted() });
    if (!b.ok) throw new Error(b.message);
    const were = await running(b.pilot);
    const first = await drive(b.pilot, decisionsOf());
    const held = await answerHeld(b.pilot, were);
    // the operator is told who answers, not that nobody can
    const said = first.lines.filter((l) => l.includes("is blocked"));
    expect(said).toHaveLength(held.length);
    for (const line of said) {
      expect(line).toContain("waits for the Account Manager");
      expect(line).not.toContain("Nobody on file can answer");
    }
    const stop = await drive(b.pilot, decisionsOf());
    await ranOnce(b.pilot, held);
    await b.pilot.close();
    expect(stop.state).toBe("waiting");
    const end = await names(cut);
    expect(end.docs).toEqual((await names(whole)).docs);
  }, 180_000);
});
