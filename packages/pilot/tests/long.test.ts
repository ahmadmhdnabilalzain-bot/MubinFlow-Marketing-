import { describe, expect, it } from "vitest";
import { drive, type Stop } from "../src/driver";
import { openPilot } from "../src/host";
import { readEntered } from "../src/ledger";
import { completeList } from "../../signup/tests/list-kit";
import {
  CLIENT, ROOT, answerAll, decisionsOf, scripted, tempRun, pinnedClock }
  from "./kit";

describe("a long walk", () => {
  it("goes as far as the decisions on file allow", async () => {
    const folder = tempRun();
    const o = await openPilot({ folder, root: ROOT,
      clock: pinnedClock(), session: scripted() });
    if (!o.ok) throw new Error(o.message);
    // the client has answered both lists plan approval asks for (5dp)
    for (const s of ["organic-social", "paid-social"]) {
      await completeList(o.pilot.ports.store, CLIENT, "long-o1", s);
    }
    let have = decisionsOf().decisions;
    let stop: Stop | undefined;
    let rounds = 0;
    for (; rounds < 12; rounds += 1) {
      stop = await drive(o.pilot, decisionsOf({ decisions: have }));
      const more = answerAll(stop.waiting, have);
      if (more.length === have.length) break;
      have = more;
    }
    await o.pilot.close();
    expect(rounds).toBeGreaterThan(1);
    expect(stop?.lines).toContain(
      "Nothing is open: every step has been taken.");
    const kinds = readEntered(folder).map((e) => e.kind);
    expect(kinds).toContain("approve-document");
    console.info("ZZ");
    (await import("node:fs")).writeFileSync(
      "/tmp/claude-0/s/876783934813/scratchpad/kinds.json", JSON.stringify(
        readEntered(folder).map((e) => e.id)));
  }, 240_000);
});
