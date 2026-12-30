// Each rise of a row reaches the operations manager in a talk of its own,
// and one rise never makes two.
import { expect, it } from "vitest";
import {
  marketingHeldAlarm, marketingMemoryStore,
} from "../../../src/marketing";
import { marketingAlarmUp } from
  "../../../src/marketing/services/talks-alarm";

const C = "c1", AT = "2026-12-20T09:00:00.000Z";

it("is told again when a reopened row goes up again", async () => {
  const s = marketingMemoryStore();
  const raise = () => marketingHeldAlarm(s, C, "m1", "the matter",
    "why", AT, "run", "account-manager");
  const row = async () => {
    const got = await s.get(C, "alarm", "talk-held/m1");
    if (!got.ok) throw new Error(got.message);
    return got;
  };
  const rise = async () => {
    for (let n = 0; n < 2; n += 1) {
      expect(await marketingAlarmUp(s, (await row()).record, AT)).toBe(true);
    }
    const l = await s.list(C, "consult");
    return l.ok ? l.records.length : -1;
  };
  await raise();
  expect(await rise()).toBe(1);
  const got = await row();
  await s.replace(C, "alarm", { ...got.record, closedAt: AT }, got.version);
  await raise();
  expect(await rise()).toBe(2);
});
