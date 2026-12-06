import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Decision } from "../src/decisions";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { readEntered } from "../src/ledger";
import { CLIENT, ROOT, decisionsOf, scripted, tempRun } from "./kit";

describe("decisions", () => {
  it("enter only what is on file, as the person who gave it", async () => {
    const folder = tempRun();
    const o = await openPilot({ folder, root: ROOT, session: scripted() });
    if (!o.ok) throw new Error(o.message);
    const p = o.pilot;
    const first = await drive(p, decisionsOf());
    expect(first.state).toBe("waiting");
    expect(readEntered(folder).map((e) => e.id)).toEqual(["intake"]);
    const brief = first.waiting.find((s) => s.artifact === "client-brief");
    const on: Decision[] = [{ kind: "approve-document", id: "d1",
      by: "owner", at: "2026-12-06T09:00:00+04:00",
      artifact: "client-brief", proof: "Said yes on the call" }];
    const next = await drive(p, decisionsOf({ decisions: on }));
    const e = readEntered(folder);
    writeFileSync("/tmp/claude-0/s/312910889108/scratchpad/dec.json",
      JSON.stringify([brief, next.lines.map((l) => l.slice(0, 160)), e,
        next.waiting.map((s) => `${s.kind} ${s.artifact}`)], null, 1));
    expect(e.map((x) => x.id)).toEqual(["intake", "d1"]);
    expect(next.waiting.some((s) => s.artifact === "client-brief"
      && s.kind === "client-approve")).toBe(false);
    // the same file again enters nothing twice
    await drive(p, decisionsOf({ decisions: on }));
    expect(readEntered(folder)).toHaveLength(2);
    const u = await p.ports.audit.list(CLIENT);
    expect(u.ok).toBe(true);
    await p.close();
  }, 120_000);
});
