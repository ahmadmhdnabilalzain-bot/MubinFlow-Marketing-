// A talk just sent up has no task yet: that is not a lost task. A row for
// it would go up as a talk about a talk, each taskless in its turn.
import { describe, expect, it } from "vitest";
import type { MarketingAlarm } from "@payroll/contract";
import type { MarketingStore }
  from "../../../src/marketing/ports";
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

const rowsOf = async (s: MarketingStore) => {
  const got = await s.list(CLIENT, "alarm");
  if (!got.ok) throw new Error("unread");
  return got.records.length;
};

/** The store where no task can be written, in a transaction or out. */
function noTask(store: MarketingStore): MarketingStore {
  const of = <T extends object>(s: T): T => new Proxy(s, {
    get: (t, k) => {
      const v = Reflect.get(t, k) as unknown;
      if (k === "create") {
        return (c: string, kind: string, ...rest: unknown[]) =>
          kind === "task"
            ? Promise.resolve({ ok: false, code: "store-failed",
              message: "no task can be written" })
            : (v as (...a: unknown[]) => unknown).call(t, c, kind, ...rest);
      }
      if (k === "transaction") {
        return (c: string, fn: (tx: object) => unknown) =>
          (v as (...a: unknown[]) => unknown).call(t, c,
            (tx: object) => fn(of(tx)));
      }
      return typeof v === "function" ? v.bind(t) : v;
    } });
  return of(store);
}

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

  // where the task cannot be made, silence would be for ever
  const held = { ...A, kind: "talk-held" as const, shelf: "run" as const,
    subject: "talk 11111111-1111-4111-8111-111111111111" };
  for (const [name, alarm] of [["an escalation", A],
    ["a talk about a held row", held]] as const) {
    it(`${name} whose task cannot be made raises its row`, async () => {
      const r = await m2aRig();
      await r.ports.store.create(CLIENT, "alarm", alarm);
      await marketingAlarmUp(r.ports.store, alarm, AT);
      const before = await rowsOf(r.ports.store);
      for (let pass = 1; pass <= 8; pass += 1) {
        await marketingTalksTakeUp(noTask(r.ports.store), CLIENT,
          later(pass));
      }
      expect(await rowsOf(r.ports.store)).toBe(before + 1);
    });
  }
});

