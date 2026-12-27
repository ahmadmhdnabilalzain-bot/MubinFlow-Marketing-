// A held round with everybody silent follows the chain of every held row:
// one row all the time, sent up to the operations manager at its time.
import { describe, expect, it } from "vitest";
import { workRound } from "@payroll/marketing-queue";
import { putPasses } from "../src";
import { changeWorld, CHANGE_CLIENT } from "./change-kit";
import { stand } from "./change-stand";

describe("a held round nobody answers", () => {
  it("stays one row for 40 days and goes up", async () => {
    const s = stand();
    s.say.judge = "refuse";
    const w = await changeWorld(s.makers, s.flow);
    // rows are stamped by the real clock: the host starts from it
    w.clock.set(Date.now());
    await w.ask("Make the headline larger.");
    await w.tick();
    const bought = [s.n.made.length, s.n.judged];
    const seen: string[] = [];
    for (let day = 1; day <= 40; day += 1) {
      await w.day();
      await putPasses(w.h);
      await workRound({ db: w.h.db, now: w.h.time.ms, id: "w", slots: 1,
        handlers: w.h.queue.handlers, settings: w.h.queue.settings });
      const l = await w.s.list(CHANGE_CLIENT, "alarm", (a) =>
        a.subject.includes("build-review/1") && !a.closedAt);
      if (!l.ok) throw new Error("unread");
      const a = l.records[0]?.record;
      seen.push(`${l.records.length}:${a?.escalatedTo ?? "-"}`);
    }
    expect([...new Set(seen.slice(3))]).toEqual(["1:operations-manager"]);
    expect(seen).toHaveLength(40);
    expect(seen.every((x) => x.startsWith("1:"))).toBe(true);
    expect([s.n.made.length, s.n.judged]).toEqual(bought);
  }, 300_000);
});
