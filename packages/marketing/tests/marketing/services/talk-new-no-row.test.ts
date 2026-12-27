// A talk just sent up has no task yet: that is not a lost task. A row for
// it would go up as a talk about a talk, each taskless in its turn.
import { describe, expect, it } from "vitest";
import type { MarketingAlarm } from "@payroll/contract";
import { marketingAlarmUp } from "../../../src/marketing";
import { marketingTalksTakeUp }
  from "../../../src/marketing/services/talks-take-up";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const later = (n: number) => new Date(Date.parse(AT) + n * 600_000)
  .toISOString();
const A: MarketingAlarm = { client: CLIENT, kind: "post-behind",
  subject: "s1", raisedAt: AT, answerBy: AT, clientWords: "A post did "
  + "less than usual.", figures: "reach 30 of a median 100",
  owner: "account-manager", escalatedAt: AT,
  escalatedTo: "operations-manager" };

describe("a talk not yet given a task", () => {
  it("over ten passes stays one row and one talk", async () => {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "alarm", A);
    await marketingAlarmUp(r.ports.store, A, AT);
    for (let pass = 1; pass <= 10; pass += 1) {
      await marketingTalksTakeUp(r.ports.store, CLIENT, later(pass));
      const rows = await r.ports.store.list(CLIENT, "alarm");
      const talks = await r.ports.store.list(CLIENT, "consult");
      if (!rows.ok || !talks.ok) throw new Error("unread");
      for (const { record } of rows.records) {
        await marketingAlarmUp(r.ports.store, { ...record,
          escalatedAt: later(pass), escalatedTo: "operations-manager" },
        later(pass));
      }
      expect([pass, rows.records.length, talks.records.length])
        .toEqual([pass, 1, 1]);
    }
  });
});
