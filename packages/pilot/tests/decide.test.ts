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
    const on: Decision[] = [{ kind: "approve-document", id: "d1",
      by: "owner", at: "2026-12-06T09:00:00+04:00",
      artifact: "agency-recommendation", tier: "standard",
      proof: "Said yes on the call" }];
    const next = await drive(p, decisionsOf({ decisions: on }));
    const e = readEntered(folder);
    expect(e.map((x) => x.id)).toEqual(["intake", "d1"]);
    // entered in the owner's name, with the time they gave it
    expect(e[1]).toMatchObject({ by: "owner", person: "Sam Owner",
      givenAt: "2026-12-06T09:00:00+04:00" });
    // and the product holds it as theirs, not as the driver's
    const chosen = await p.ports.store.list(CLIENT, "document",
      (x) => x.envelope.artifact === "agency-recommendation");
    expect(chosen.ok && chosen.records.map((x) =>
      x.record.envelope.clientApproval?.name)).toContain("Sam Owner");
    expect(next.waiting.some((s) => s.artifact === "agency-recommendation"
      && s.kind === "client-approve")).toBe(false);
    // the brief waits for no second yes: the one given at intake stands
    expect(first.waiting.some((s) => s.artifact === "client-brief"))
      .toBe(false);
    // the same file again enters nothing twice
    await drive(p, decisionsOf({ decisions: on }));
    expect(readEntered(folder)).toHaveLength(2);
    await p.close();
  }, 120_000);
});
