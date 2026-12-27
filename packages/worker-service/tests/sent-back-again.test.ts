// Every asking past the allowance reaches the account manager: added to
// the row while it is open, opening it again once it was settled.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingPeriodAt, marketingRequestRevision,
} from "@payroll/marketing/marketing";
import { CLIENT, month } from "./sent-back-rig";

const CASES = [
  ["the phone number on it is wrong, stop it", "and the address too",
    "it still shows the old number"],
  ["رقم الهاتف اللي عليه غلط، وقفوه", "والعنوان بعد",
    "بعده يظهر الرقم القديم"]] as const;

describe("asking again past the allowance", () => {
  it.each(CASES)("one row, the newest on top: %s",
    async (first, second, third) => {
      const m = await month();
      const own = await m.ownPost();
      const period = (await marketingPeriodAt(m.store, CLIENT,
        "2026-12-07"))!;
      const ask = async (words: string) => {
        const at = (await own.asked())!;
        return marketingRequestRevision(
          { store: m.store, changes: m.changes },
          { client: CLIENT, period, piece: at.post, action: at.action,
            id: randomUUID(), session: m.session, words,
            chosen: "minor" });
      };
      // the free round
      expect(await ask("make it warmer")).toMatchObject({ ok: true });
      await m.ticks();
      await m.files(own.key, 2);
      await m.ticks();
      const rows = async () => {
        const l = await m.store.list(CLIENT, "alarm",
          (a) => a.subject.startsWith("past allowance "));
        return l.ok ? l.records.map((r) => r.record) : [];
      };
      const answer = async (settled?: true) => marketingAnswerAlarm(
        m.store, CLIENT, "talk-held", (await rows())[0]!.subject,
        m.clock.at(), "account-manager", { kind: "action",
          words: "Spoke to them.", ...settled ? { settled } : {} });
      await ask(first);
      expect((await rows())[0]!.figures).toContain(first);
      await ask(second);
      let now = await rows();
      expect(now).toHaveLength(1);
      expect(now[0]!.figures).toContain(second);
      expect(JSON.stringify(now[0])).toContain(first);
      expect(await answer(true)).toEqual({ ok: true });
      m.clock.hours(1);
      await ask(third);
      now = await rows();
      expect(now).toHaveLength(1);
      expect(now[0]!.closedAt).toBeUndefined();
      expect(now[0]!.answer).toBeUndefined();
      expect(now[0]!.figures).toContain(third);
      expect(JSON.stringify(now[0])).toContain(second);
    }, 300_000);
});
