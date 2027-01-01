// LEDGER 5dp: a road that knows a talk's order keeps it on the talk, and
// the ruler reads it from there.
import { describe, expect, it } from "vitest";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";
import { marketingRulerTodo }
  from "../../../src/marketing/services/talk-ruler-view";
import { marketingTalkAbout }
  from "../../../src/marketing/services/matter-order";
import { marketingHeldAlarm, marketingHeldToldUp }
  from "../../../src/marketing/services/talks-held";
import { marketingTellHandUps }
  from "../../../src/marketing/services/talks-told";
import { marketingTalksTakeUp }
  from "../../../src/marketing/services/talks-take-up";

const AT = "2026-11-10T09:00:00.000Z";
const JOB = "C-0001-J002";
const START = { id: "talk-1", client: "c1", channel: "consult" as const,
  opener: "account-manager", to: "marketing-strategist", question: "Q" };
const task = { client: "c1", id: "other", jobNumber: JOB,
  period: "2026-11-01-30d", artifact: "content-calendar", key: "k",
  state: "done", agent: "marketing-strategist" };

/** The memory store, with `other` the one task on file. */
function world() {
  const real = marketingMemoryStore();
  const get = (s: typeof real) => (c: string, kind: string, key: string) =>
    kind !== "task" ? s.get(c, kind as never, key)
      : Promise.resolve(key === "other"
        ? { ok: true, version: 1, record: task }
        : { ok: false, code: "not-found", message: "gone" });
  const over = (s: typeof real): typeof real => new Proxy(s, {
    get: (t, k) => k === "get" ? get(t) : k === "create"
      // no job folder here: a move's task is taken as filed
      ? (c: string, kind: string, rec: object) => kind === "task"
        ? Promise.resolve({ ok: true })
        : t.create(c, kind as never, rec as never)
      : k === "transaction"
      ? (c: string, run: (tx: never) => Promise<unknown>) =>
        t.transaction(c, (tx) => run(over(tx as never) as never) as never)
      : Reflect.get(t, k) });
  return over(real);
}
const talk = async (s: ReturnType<typeof world>, id: string) => {
  const got = await s.get("c1", "consult", id);
  if (!got.ok) throw new Error(got.message);
  return got.record;
};

describe("a talk's order", () => {
  it("is read where the chat that opened it kept it", async () => {
    const t = { ...marketingTalkOpen(START, AT), order: "w2",
      service: "website" };
    expect(await marketingTalkAbout(world(), t as never))
      .toMatchObject({ service: "website" });
  });
  it("is the colleague's task's where the asking task is lost",
    async () => {
      const s = world();
      await s.create("c1", "consult", { ...marketingTalkOpen({ ...START,
        askerTask: "gone", consultTask: "other" }, AT), unshown: true });
      await marketingTalksTakeUp(s, "c1", AT);
      expect((await talk(s, "talk-1")).jobNumber).toBe(JOB);
    });
  it("goes up with the matter to the manager", async () => {
    const s = world();
    const t = marketingTalkOpen({ ...START, jobNumber: JOB,
      askerTask: "other" }, AT);
    await marketingHeldAlarm(s, "c1", { talk: t, subject: "x" }, "x",
      "held", AT, undefined, "account-manager");
    await marketingHeldToldUp(s, "c1", "x", 1, AT);
    await marketingTellHandUps(s, "c1", t, "x", AT);
    const row = await s.get("c1", "alarm", "talk-held/x");
    const id = row.ok ? row.record.toldUp![0]!.talk! : "";
    expect((await talk(s, id)).jobNumber).toBe(JOB);
  });
});

const unread = (s: ReturnType<typeof world>) => new Proxy(s, {
  get: (t, k) => k === "get"
    ? (c: string, kind: string, key: string) => kind === "task"
      ? Promise.resolve({ ok: false, code: "unavailable", message: "down" })
      : t.get(c, kind as never, key)
    : Reflect.get(t, k) });

it("places nothing where the old task cannot be read", async () => {
  const s = world();
  await s.create("c1", "consult", { ...marketingTalkOpen({ ...START,
    askerTask: "gone", consultTask: "other" }, AT), unshown: true });
  await marketingTalksTakeUp(unread(s), "c1", AT);
  const kept = await talk(s, "talk-1");
  expect([kept.jobNumber, kept.askerTask]).toEqual([undefined, "gone"]);
});

it("shows a ruler nothing where its task cannot be read", async () => {
  await expect(marketingRulerTodo(unread(world()),
    marketingTalkOpen(START, AT), "RULE")).rejects.toThrow(/down/);
});

it("holds where the task of a talk cannot be read", async () => {
  const s = { get: async () => ({ ok: false, code: "unavailable",
    message: "down" }) };
  await expect(marketingTalkAbout(s as never, marketingTalkOpen(START, AT)))
    .rejects.toThrow(/down/);
});
