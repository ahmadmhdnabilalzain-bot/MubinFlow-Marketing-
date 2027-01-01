// LEDGER 5dp: a matter with no job is of the order that is paid, not
// ended, of its service and of its period; only two of one service and
// period are held, on one row the team answers with the job number.
import { describe, expect, it } from "vitest";
import { marketingTalkOpen, marketingTalkRaise }
  from "@payroll/engine/marketing";
import { marketingTalksTakeUp }
  from "../../../src/marketing/services/talks-take-up";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";
import { marketingTalkAbout }
  from "../../../src/marketing/services/matter-order";
import { marketingRulerTodo }
  from "../../../src/marketing/services/talk-ruler-view";
import { marketingRulerWords }
  from "../../../src/marketing/services/talk-seen";
import { marketingOrderWords }
  from "../../../src/marketing/services/order-words";

type Order = { id: string; service: string; state?: string; paid?: string;
  start?: string; job?: string; words: string };

/** A client's orders, each with its job and its chat. */
function client(orders: Order[], closed?: string) {
  const real = marketingMemoryStore();
  const rows: Record<string, object[]> = {
    job: orders.map((o, n) => ({ number: `C-0001-J00${n + 1}`,
      order: o.id, kind: o.service })),
    "signup-order": orders.map((o) => ({ id: o.id, client: "c1",
      service: o.service, state: o.state ?? "paid",
      paidAt: `${o.paid ?? "2026-11-01"}T09:00:00.000Z`,
      period: { start: o.start ?? "2026-11-01", days: 30 } })),
    "intake-chat": orders.map((o) => ({ client: "c1", order: o.id,
      service: o.service, turns: [{ from: "client", text: o.words,
        at: `${o.paid ?? "2026-11-01"}T10:00:00.000Z` }] })),
    "job-history": closed ? [{ jobNumber: "C-0001-J001", seq: 1,
      kind: "closed", at: `${closed}T09:00:00.000Z` }] : [],
    document: [{ jobNumber: "C-0001-J002", body: {},
      envelope: { artifact: "client-brief", status: "signed-off",
        version: 1, clientApproval: {} } }],
    task: [{ id: "task-1", artifact: "content-calendar",
      client: "c1", period: "2026-11-01-30d", todo: "the month" }] };
  const task = async () => ({ ok: true, version: 1,
    record: rows["task"]![0] });
  return new Proxy(real, { get: (s, k) => k === "get"
    ? (c: string, kind: string, key: string) => kind === "task"
      ? task() : s.get(c, kind as never, key)
    : k !== "list" ? Reflect.get(s, k)
    : (c: string, kind: string, keep?: never) => kind in rows
        ? Promise.resolve({ ok: true, records: rows[kind]!
          .filter((r) => !keep || (keep as (x: object) => boolean)(r))
          .map((record) => ({ record, version: 1 })) })
        : s.list(c, kind as never, keep) });
}
const read = async (store: ReturnType<typeof client>, about: object) =>
  (await marketingOrderWords(store, "c1", undefined, false, about)).said
    .map((t) => t.text);
const site = (id: string, words: string, more: object = {}): Order =>
  ({ id, service: "website", words, ...more });
const social = (id: string, words: string, more: object = {}): Order =>
  ({ id, service: "organic-social", words, ...more });

describe("the order of a matter with no job", () => {
  it("is the paid one beside an abandoned checkout", async () => {
    const s = client([site("w1", "PAID"),
      site("w2", "ABANDONED", { state: "awaiting-payment" })]);
    expect(await read(s, { on: "2026-11-10" })).toEqual(["PAID"]);
  });
  it("is told by its service beside another", async () => {
    const s = client([site("w1", "SITE"), social("s1", "POSTS")]);
    expect(await read(s, { service: "organic-social", on: "2026-11-10" }))
      .toEqual(["POSTS"]);
  });
  it("is told by its period through a renewal", async () => {
    const s = client([social("s1", "NOVEMBER"), social("s2", "DECEMBER",
      { start: "2026-12-01", paid: "2026-11-25" })]);
    for (const [period, words] of [["2026-11-01-30d", "NOVEMBER"],
      ["2026-12-01-30d", "DECEMBER"]]) {
      expect(await read(s, { service: "organic-social", period,
        on: "2026-11-28" })).toEqual([words]);
    }
  });
  it("is held between two websites until the team names one", async () => {
    const s = client([site("w1", "FIRST"), site("w2", "SECOND")]);
    const about = { service: "website", matter: "talk-1",
      on: "2026-11-10" };
    for (let i = 0; i < 2; i += 1) {
      await expect(read(s, about)).rejects
        .toThrow(/which of the client's 2 orders cannot be told/);
    }
    const alarms = await s.list("c1", "alarm");
    const rows = alarms.ok ? alarms.records : [];
    expect(rows).toHaveLength(1);
    const { record, version } = rows[0]!;
    expect(record).toMatchObject({ subject: "which order talk-1",
      asked: ["C-0001-J001", "C-0001-J002"] });
    await s.replace("c1", "alarm", { ...record, answer: { by: "account-manager",
      kind: "action",
      at: "2026-11-11T09:00:00.000Z", words: "c-0001-j002." } } as never,
    version);
    expect(await read(s, about)).toEqual(["SECOND"]);
    const after = await s.list("c1", "alarm");
    expect(after.ok && after.records[0]!.record).toHaveProperty("closedAt");
  });
  it("is the client's as a whole across services, none named", async () => {
    const s = client([site("w1", "SITE"), social("s1", "POSTS")]);
    expect((await read(s, { on: "2026-11-10" })).sort())
      .toEqual(["POSTS", "SITE"]);
  });
});

it("a talk is told by its task's document: a calendar is never the site",
  async () => {
    const s = client([site("w1", "SITE"), social("s1", "POSTS")]);
    const about = await marketingTalkAbout(s, { client: "c1", id: "talk-9",
      channel: "consult", askerTask: "task-1",
      turns: [{ at: "2026-11-10T09:00:00.000Z" }] } as never);
    expect(about).toMatchObject({ service: "organic-social",
      period: "2026-11-01-30d", matter: "talk-9" });
    expect(await read(s, about)).toEqual(["POSTS"]);
  });

it("an intake chat's talk is ruled on its own order", async () => {
  const s = client([site("w1", "FIRST"), site("w2", "SECOND")]);
  const shown = await marketingRulerTodo(s as never, { client: "c1",
    id: "talk-9", channel: "intake-watch", askerTask: "talk-9",
    order: "w2", asker: "account-manager", to: "client-onboarding",
    service: "website", question: "Q",
    turns: [{ at: "2026-11-10T09:00:00.000Z" }] } as never, "RULE");
  expect(shown).toContain("SECOND");
  expect(shown).not.toContain("FIRST");
});

it("a held talk goes on at the next wake after the team's answer",
  async () => {
    const AT = "2026-11-10T09:00:00.000Z";
    const base = client([social("s1", "FIRST"), social("s2", "SECOND")]);
    const filed: { todo: string }[] = [];
    const s = new Proxy(base, { get: (t, k) => k !== "create"
      ? Reflect.get(t, k) : (c: string, kind: string, rec: never) =>
        kind === "task" ? Promise.resolve({ ok: !!filed.push(rec) })
          : t.create(c, kind as never, rec) });
    const up = marketingTalkRaise(marketingTalkOpen({ id: "talk-1",
      client: "c1", channel: "consult", opener: "account-manager",
      to: "marketing-strategist", question: "Q", askerTask: "task-1",
      consultTask: "task-1" }, AT));
    if (!up.ok) throw new Error(up.why);
    await s.create("c1", "consult", { ...up.talk, unshown: true });
    const rows = async () => {
      const l = await s.list("c1", "alarm");
      return l.ok ? l.records : [];
    };
    await marketingTalksTakeUp(s, "c1", AT);
    await marketingTalksTakeUp(s, "c1", AT);
    expect(filed).toHaveLength(0);
    expect((await rows()).map((r) => r.record.subject))
      .toEqual(["which order talk-1"]);
    const [row] = await rows();
    await s.replace("c1", "alarm", { ...row!.record, answer: {
      by: "account-manager", kind: "action", at: AT,
      words: "C-0001-J002" } }, row!.version);
    await marketingTalksTakeUp(s, "c1", AT);
    expect(filed.length).toBeGreaterThan(0);
    expect(filed[0]!.todo).toContain("SECOND");
    expect(filed[0]!.todo).not.toContain("FIRST");
    expect((await rows())[0]!.record).toHaveProperty("closedAt");
  });

it("a matter after its only order ended is told it, marked ended",
  async () => {
    const s = client([site("w1", "RAN"),
      site("w2", "ABANDONED", { state: "awaiting-payment" })], "2026-11-05");
    const shown = await marketingRulerWords(s as never, "c1", undefined, {},
      [], false, { service: "website", on: "2026-12-20" });
    expect(shown).toContain("This order has ended.");
    expect(shown).toContain("RAN");
    expect(shown).not.toContain("ABANDONED");
  });
it("a matter of no known date is not given the live order over a closed",
  async () => {
    const s = client([site("w1", "OLD"), site("w2", "NEW")], "2026-10-01");
    await expect(read(s, { service: "website" })).rejects
      .toThrow(/which of the client's 2 orders/);
  });
