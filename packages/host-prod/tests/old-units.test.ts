// A unit stored before a kind had to name its work never stops the round:
// every kind, with an empty payload.
import { describe, expect, it } from "vitest";
import { enqueue, getUnit, workRound } from "@payroll/marketing-queue";
import { pgRecords } from "../src/kv";
import { unitRan, unitStopped } from "../src/stopped";
import { WORK, type UnitKind } from "../src/work-names";
import { CLIENT, freshDb, hand, host, type Hand } from "./kit";

const KINDS = Object.keys(WORK) as UnitKind[];
/** The kinds whose work is the pass itself. */
const PASSES = KINDS.filter((k) => WORK[k] === null);

describe("a unit of any kind with an empty payload", () => {
  it("has a row when it stops, and clears it when done", async () => {
    const h = await host(await freshDb(), { now: hand(undefined, 50) });
    const rec = pgRecords(h.db, h.time.iso);
    for (const kind of KINDS) {
      const u = { id: `u-${kind}`, client: CLIENT, kind, payload: {} };
      const name = PASSES.includes(kind) ? kind : `${kind}-${u.id}`;
      const at = `${CLIENT}/stopped/${name}`;
      await unitStopped(h)(u, "the try failed");
      expect(await rec.get("senior-queue", at), kind)
        .toMatchObject({ status: "open" });
      await unitRan(h)(kind, CLIENT, "done", u as never);
      expect(await rec.get("senior-queue", at), kind)
        .toMatchObject({ status: "cleared" });
    }
    await h.close();
  }, 60_000);

  it("is worked through by the round to an end", async () => {
    const h = await host(await freshDb(), { now: hand(undefined, 50) });
    for (const kind of KINDS) {
      await enqueue(h.db, h.time.ms as never, { id: `u-${kind}`,
        client: CLIENT, kind, priority: 5, payload: {} });
    }
    for (let i = 0; i < KINDS.length; i += 1) {
      await workRound({ db: h.db, now: h.time.ms as never,
        handlers: h.queue.handlers, id: "w1", slots: 4,
        onStopped: unitStopped(h), onDone: unitRan(h),
        settings: h.queue.settings });
      // past every wait between tries
      (h.time.ms as Hand).add(3_600_000);
    }
    for (const kind of KINDS) {
      const got = await getUnit(h.db, `u-${kind}`);
      expect(["done", "failed"], `${kind}: ${got!.state}`)
        .toContain(got!.state);
    }
    await h.close();
  }, 60_000);
});
