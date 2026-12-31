import { describe, expect, it } from "vitest";
import {
  marketingAskKind, marketingAskTask,
} from "@payroll/marketing/marketing";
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
    const gaps = await o.pilot.ports.store.list(CLIENT, "task",
      (t) => marketingAskTask(t) && marketingAskKind(t) === "gap");
    await o.pilot.close();
    // what our checklist never asked stays with the team, filed once
    expect(gaps.ok && gaps.records.map((r) => r.record.state))
      .toContain("waiting-for-person");
    expect(rounds).toBeGreaterThan(1);
    expect(stop?.lines).toContain(
      "Nothing is open: every step has been taken.");
    const kinds = readEntered(folder).map((e) => e.kind);
    expect(kinds).toContain("approve-document");
  }, 240_000);
});
