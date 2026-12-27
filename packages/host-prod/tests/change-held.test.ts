// The held row of a round: no answer on it buys a make or a verdict.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { changeWorld, CHANGE_CLIENT } from "./change-kit";
import { stand } from "./change-stand";

const REPLIES = {
  "go on": { words: "Go on.", goOn: true as const },
  stop: { words: "Stop.", reply: { do: "stop" as const } },
  settled: { words: "Settled by phone.", settled: true as const },
  "plain words": { words: "I will look at it tomorrow." },
};

describe("a round held after every make", () => {
  it.each(Object.entries(REPLIES))("%s buys nothing and keeps one row",
    async (_name, reply) => {
      const s = stand();
      const w = await changeWorld(s.makers, s.flow);
      s.say.judge = "refuse";
      await w.ask("Make the headline larger.");
      await w.tick();
      const bought = [s.n.made.length, s.n.judged];
      const alarms = await w.s.list(CHANGE_CLIENT, "alarm",
        (a) => !a.closedAt && a.subject.includes("build-review/1"));
      if (!alarms.ok) throw new Error("unread");
      expect(alarms.records).toHaveLength(1);
      // taken or refused by the alarm, it buys nothing either way
      await marketingAnswerAlarm(w.s, CHANGE_CLIENT,
        "talk-held", alarms.records[0]!.record.subject, w.h.time.iso(),
        "account-manager", { kind: "action", ...reply });
      for (let i = 0; i < 6; i += 1) await w.tick();
      expect([s.n.made.length, s.n.judged]).toEqual(bought);
      expect((await w.rounds())[0]!.done).toBe(false);
      expect(w.held().map((r) => r.matter)).toEqual(["build-review/1"]);
    }, 120_000);
});
