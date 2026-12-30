// A paid, undelivered order in any state that nothing asks about and no
// clock wakes has exactly one row on each of forty days. The states come
// from the order machines' own lists: a new one is walked by itself.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingHeldAlarm, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { ADS_STEPS } from "../src/ads-core";
import { CLIENT_STEPS as LOGO_CLIENT, PAID_STEPS as LOGO_PAID }
  from "../src/logo-order";
import { orderNet, ORDER_KINDS } from "../src/order-net";
import { runSlot, type JobEnv } from "../src/jobs";
import { AUTO_STEPS, CLIENT_STEPS } from "../src/order-steps";
import { memoryRecords } from "../src/records";
import { rig as rig0, stub } from "./social-order-kit";
import { nextStep, SEARCH_STEPS } from "../src/search-order";
import { PIECE_CHECKS, PIECE_STATUSES }
  from "../src/social-order-types";

const C = "demo";
const START = Date.parse("2026-01-05T00:00:00.000Z");
const at = (days: number) => new Date(START + days * 86_400_000)
  .toISOString();

function rig() {
  const store = marketingMemoryStore();
  const records = memoryRecords();
  const env = () => ({ records, ports: {}, owner: "t",
    host: { ports: { store } } }) as never;
  const rows = async () => {
    const l = await store.list(C, "alarm");
    return l.ok ? l.records.map((r) => r.record) : [];
  };
  const open = async () => (await rows())
    .filter((r) => !r.closedAt && !r.answer);
  const day = async (d: number) => orderNet(env(), C, at(d));
  const put = (kind: string, value: object) =>
    records.put(kind, `${C}/o1`, value);
  return { records, store, rows, open, day, put };
}

// an order as the service makes it: its days, its dates, three pieces
const made = async () => {
  const k = rig0(stub());
  await k.tick();
  return await k.state() as Record<string, unknown> & { pieces: object[] };
};
const REAL = await made();
const LATER = "2026-12-28";
const social = (pieces: object[], more = {}) => ({ ...REAL,
  answerHours: null, direction: undefined, scripts: undefined,
  firstDay: LATER, pieces, ...more });
const piece = (status: string, check = "passed", more = {}) =>
  ({ ...REAL.pieces[0], status, check, day: LATER, from: LATER,
    ...status === "waiting" ? { shownAt: at(-40) } : {}, ...more });
const paid = (steps: string[]) => steps.filter((s) =>
  !["intake", "logo-job", "brief-confirm", "payment"].includes(s));

const STATES: Record<string, object[]> = {
  "social-order": [...PIECE_STATUSES.flatMap((s) => PIECE_CHECKS.flatMap((c) =>
    [social([piece(s, c)]), social([piece(s, c, { talkHeld: [{ alarm: "gone",
      matter: "m" }] })]), social([piece("approved"), piece(s, c)])])),
  social([]), social([piece("approved")])],
  "website-order": paid([...Object.keys(CLIENT_STEPS),
    ...Object.keys(AUTO_STEPS), "unknown-step"])
    .flatMap((step) => [{ step, since: at(-40) },
      { step, since: at(-40), waiting: { who: "team", why: "x" } },
      { step, since: at(-40), held: [{ alarm: "gone", matter: "m" }] }]),
  "logo-order": paid([...LOGO_CLIENT, ...LOGO_PAID])
    .map((step) => ({ step, since: at(-40) })),
  "ads-order": ADS_STEPS.map((step) => ({ step, since: at(-40), failures: {},
    held: {}, creatives: {} })),
  "search-order": paid(SEARCH_STEPS.map((s) => s.id)).map((id) => ({
    paid: true, shownAt: at(-40), monthly: true, findings: [],
    done: SEARCH_STEPS.slice(0,
      SEARCH_STEPS.findIndex((s) => s.id === id)).map((s) => s.id) }))
    // a step that does not apply to this order leaves it finished
    .filter((o) => nextStep(o as never) !== null),
  "schedule-order": [{ step: "post", since: at(0), planned: {}, sent: {} },
    { step: "post", since: at(0), sent: {}, approvals: {},
      planned: { p1: { accountId: "a", publishAt: at(60) } } }],
};

describe("every state of every order", () => {
  it("is walked: each kind the net reads has its states here", () => {
    expect(Object.keys(STATES).sort())
      .toEqual(Object.keys(ORDER_KINDS).sort());
  });

  for (const [kind, states] of Object.entries(STATES)) {
    it(`${kind}: one row, and never a silent or a double day`, async () => {
      expect(states.length).toBeGreaterThan(0);
      for (const state of states) {
        const r = rig();
        await r.put(kind, state);
        for (let d = 0; d < 40; d += 1) {
          await r.day(d);
          expect(await r.open(), `${JSON.stringify(state)} day ${d}`)
            .toHaveLength(1);
        }
        expect(await r.rows()).toHaveLength(1);
      }
    }, 60_000);
  }
});

describe("what counts as cared for", () => {
  const still = social([piece("held", "unprepared")]);
  const quiet = async (state: object, more?: (r: ReturnType<typeof rig>) =>
  Promise<unknown>, day = 0) => {
    const r = rig();
    await r.put("social-order", state);
    await more?.(r);
    await r.day(day);
    return (await r.rows()).filter((x) => x.subject.startsWith("stands-still"))
      .length === 0;
  };

  it("an open row, matter or queue item of the order", async () => {
    expect(await quiet(still, (r) => marketingHeldAlarm(r.store, C,
      "stuck o1 make", "order o1", "x", at(0), "run",
      "account-manager"))).toBe(true);
    expect(await quiet(still, (r) => r.records.put("senior-queue",
      `${C}/triage/social-order:o1/x`, { status: "open", at: at(0),
        reasons: [] }))).toBe(true);
  });

  it("never a matter that closes only by itself", async () => {
    const r = rig();
    await r.put("ads-order", { step: "running", since: at(-40),
      failures: {}, held: {}, creatives: {} });
    await r.records.put("senior-queue", `${C}/ads-door/o1`, { client: C,
      order: "o1", kind: "ads-door", status: "open", at: at(0),
      reasons: [] });
    await r.day(0);
    expect((await r.open()).map((x) => x.subject))
      .toEqual(["stands-still o1"]);
  });

  it("an answer under an hour old, and no longer", async () => {
    const r = rig();
    await r.put("social-order", still);
    await r.day(0);
    const [row] = await r.rows();
    await marketingAnswerAlarm(r.store, C, row!.kind, row!.subject, at(0),
      "account-manager", { kind: "reason", words: "seen" });
    await r.day(0.02);
    expect(await r.open()).toHaveLength(0);
    for (let d = 1; d <= 3; d += 1) await r.day(d);
    expect(await r.open()).toHaveLength(1);
    expect(await r.rows()).toHaveLength(1);
    expect((await r.open())[0]!.figures).toContain("(time 2)");
  });

  it("a wait on the client is left three days, then told", async () => {
    const r = rig();
    await r.put("website-order", { step: "approve", since: at(0),
      waiting: { who: "client", why: "approve" } });
    for (let d = 0; d < 3; d += 1) await r.day(d);
    expect(await r.rows()).toHaveLength(0);
    for (let d = 3; d < 9; d += 1) await r.day(d);
    const rows = await r.rows();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.figures).toContain("waiting for the client since "
      + "2026-01-05");
  });

  it("a long build that crosses a tick raises no row", async () => {
    const r = rig();
    await r.put("website-order", { step: "website-build", since: at(0) });
    const held = new Set<string>();
    const store = Object.assign(r.store, {
      acquireRunLease: async (_c: unknown, client: string, i:
      { purpose: string }) => {
        const k = `${client}|${i.purpose}`;
        if (held.has(k)) return { ok: false, code: "lease-held" };
        held.add(k);
        return { ok: true, lease: {} };
      },
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async (_c: unknown, client: string, i:
      { purpose: string }) => {
        held.delete(`${client}|${i.purpose}`);
        return { ok: true };
      } });
    const e = { records: r.records, owner: "o", ports: {},
      settings: { retryMinutes: [1, 1, 1], leaseSeconds: 60 },
      host: { ports: { store } } } as unknown as JobEnv;
    await runSlot(e, { id: "website-order", every: "order" } as never, C,
      "o1:website-build", "website-order:o1", at(0), "Asia/Dubai",
      async () => {
        await orderNet(e, C, at(0.1));
        expect(await r.rows()).toHaveLength(0);
        return { ok: true };
      });
    await orderNet(e, C, at(1));
    expect(await r.rows()).toHaveLength(1);
  });

  it("no post day or start date quiets a piece that is not ready",
    async () => {
      for (const pieces of [[piece("held", "unprepared")],
        [piece("approved"), piece("held", "unprepared", { id: "p2" })]]) {
        const r = rig();
        await r.put("social-order", social(pieces));
        await r.day(0);
        expect(await r.open()).toHaveLength(1);
      }
    });

  it("a clock: a near run, a review window, an approved post", async () => {
    const job = (hours: number) => (r: ReturnType<typeof rig>) =>
      r.records.put("job-state", `${C}/social-order:o1`, {
        job: "social-order:o1", nextTryAt: at(hours / 24) });
    expect(await quiet(still, job(2))).toBe(true);
    expect(await quiet(still, job(168))).toBe(false);
    expect(await quiet(social([piece("waiting", "passed",
      { shownAt: at(0) })], { answerHours: 72 }))).toBe(true);
    const r = rig();
    await r.put("schedule-order", { step: "post", sent: {},
      approvals: { p1: {} },
      planned: { p1: { accountId: "a", publishAt: at(9) } } });
    await r.day(0);
    expect(await r.rows()).toHaveLength(0);
  });

  it("closes its row when the order ends, and owes unpaid nothing",
    async () => {
      const r = rig();
      await r.put("social-order", still);
      await r.day(0);
      await r.put("social-order", { ...still, done: true });
      await r.day(1);
      expect(await r.open()).toHaveLength(0);
      expect(await quiet({ ...still, step: "payment" })).toBe(true);
    });

  it("a healthy order raises no row over forty days: a pick lock, a month "
    + "being made, a shown piece in its window", async () => {
    for (const [kind, rec, days] of [
      ["website-order", { step: "pick-lock", since: at(0), until: at(40),
        waiting: { who: "time", why: "pick lock" } }, 40],
      ["social-order", social([piece("held", "todo")],
        { made: false, making: { deadline: at(1), total: 1, made: 0 } }), 1],
      ["ads-order", { step: "running", since: at(0), failures: {}, held: {},
        creatives: {}, plan: { startDate: at(11) } }, 40],
    ] as const) {
      const r = rig();
      await r.put(kind, rec);
      for (let d = 0; d < days; d += 1) await r.day(d);
      expect(await r.rows(), kind).toHaveLength(0);
    }
  });

  it("says it is the client's turn where only they are waited on",
    async () => {
      const r = rig();
      await r.put("website-order", { step: "approve", since: at(0),
        waiting: { who: "client", why: "approve" } });
      await r.day(4);
      expect((await r.rows())[0]!.clientWords).toBe(
        "We are waiting for your answer (order o1).");
    });

  it("a paid order with no record has one row an hour after payment",
    async () => {
      const r = rig();
      const order = { id: "o1", state: "paid", paidAt: at(0) };
      const real = r.store.list.bind(r.store);
      Object.assign(r.store, { list: async (c: string, kind: string,
        f?: never) => kind === "signup-order" ? { ok: true,
        records: [{ record: order, version: 1 }] }
        : real(c, kind as never, f) });
      await r.day(0.02);
      expect(await r.rows()).toHaveLength(0);
      for (let d = 1; d < 40; d += 1) await r.day(d);
      expect(await r.open()).toHaveLength(1);
      expect(await r.rows()).toHaveLength(1);
      await r.put("website-order", { step: "website-build", since: at(40),
        done: true });
      await r.day(41);
      expect(await r.open()).toHaveLength(0);
    });

  // a filed task is not work: only one that has moved counts
  it.each([
    ["a tier order whose task runs", undefined, "running", 0],
    ["a tier order whose task is done", undefined, "done", 0],
    ["a tier order waiting on a person", undefined, "waiting-for-person", 0],
    ["a tier order whose task stays queued", undefined, "queued", 1],
    ["a tier order with no task", undefined, undefined, 1],
    ["a service order, its machine not begun", "social-content", "done", 1],
  ])("%s", async (_n, service, state, rows) => {
    const r = rig();
    const order = { id: "o1", state: "paid", paidAt: at(0), service,
      period: { start: "2026-12-07", end: "2027-01-05", days: 30 } };
    const task = { period: "2026-12-07-30d", createdAt: at(0), state };
    const real = r.store.list.bind(r.store);
    const listed = (records: unknown[]) => ({ ok: true,
      records: records.map((record) => ({ record, version: 1 })) });
    Object.assign(r.store, { list: async (c: string, kind: string,
      f?: never) => kind === "signup-order" ? listed([order])
      : kind === "task" ? listed(state ? [task] : [])
      : real(c, kind as never, f) });
    // an hour in, a queued task is still within its working day
    await r.day(0.1);
    if (state) expect(await r.open()).toHaveLength(service ? 1 : 0);
    for (let d = 1; d <= 40; d += 1) await r.day(d);
    expect(await r.open()).toHaveLength(rows);
    expect(await r.rows()).toHaveLength(rows);
  });

  it("closes the row when the queued task starts", async () => {
    const r = rig();
    const order = { id: "o1", state: "paid", paidAt: at(0),
      period: { start: "2026-12-07", end: "2027-01-05", days: 30 } };
    const task = { period: "2026-12-07-30d", createdAt: at(0),
      state: "queued" };
    const real = r.store.list.bind(r.store);
    const listed = (records: unknown[]) => ({ ok: true,
      records: records.map((record) => ({ record, version: 1 })) });
    Object.assign(r.store, { list: async (c: string, kind: string,
      f?: never) => kind === "signup-order" ? listed([order])
      : kind === "task" ? listed([task]) : real(c, kind as never, f) });
    for (let d = 1; d <= 9; d += 1) await r.day(d);
    expect(await r.open()).toHaveLength(1);
    task.state = "running";
    await r.day(10);
    expect(await r.open()).toHaveLength(0);
  });

  it("finds a launched order by its job number too", async () => {
    for (const kind of ["website-order", "logo-order", "social-order",
      "search-order", "ads-order", "schedule-order", "logo-order-file"]) {
      const r = rig();
      const lists: Record<string, object[]> = {
        "signup-order": [{ id: "ord_1", state: "paid", paidAt: at(0) }],
        job: [{ number: "C-0001-J001", order: "ord_1" }] };
      const real = r.store.list.bind(r.store);
      Object.assign(r.store, { list: async (c: string, k: string,
        f?: never) => lists[k] ? { ok: true, records: lists[k]!.map(
        (record) => ({ record, version: 1 })) }
        : real(c, k as never, f) });
      await r.records.put(kind, `${C}/C-0001-J001`, { step: "pick",
        since: at(0), done: true });
      await r.day(0.2);
      await r.day(2);
      expect(await r.rows(), kind).toHaveLength(0);
    }
  });

  it("a made step's judge has its own job: its near run counts", async () => {
    const r = rig();
    await r.put("website-order", { step: "ready-to-judge", since: at(0),
      waiting: { who: "team", why: "the director's review" } });
    await r.records.put("job-state", `${C}/website-order:o1:judge:1`, {
      job: "website-order:o1:judge:1", nextTryAt: at(2 / 24) });
    await r.day(0.04);
    expect(await r.rows()).toHaveLength(0);
    await r.day(1);
    expect(await r.rows()).toHaveLength(1);
  });

  it("a review of five hours on the judge's own job: no row; the same with "
    + "its wake gone: one at the next pass", async () => {
    const r = rig();
    await r.put("website-order", { step: "ready-to-judge", since: at(0),
      waiting: { who: "team", why: "the director's review" } });
    const yes = async () => ({ ok: true, lease: {} });
    const store = Object.assign(r.store, { acquireRunLease: yes,
      renewRunLease: yes, releaseRunLease: yes });
    const e = { records: r.records, owner: "t", ports: {},
      settings: { retryMinutes: [30, 60, 240], leaseSeconds: 60 },
      host: { ports: { store } } } as unknown as JobEnv;
    const name = "website-order:o1:judge:1";
    for (let m = 0; m <= 300; m += 10) {
      const now = at(m / 1440);
      await runSlot(e, { id: "website-order", every: "order" } as never, C,
        "o1:judge:website-design:1", name, now, "Asia/Dubai",
        async () => ({ ok: false, code: "not-connected",
          message: "the director has not answered" }));
      await orderNet(e, C, now);
    }
    expect(await r.rows()).toHaveLength(0);
    await r.records.put("job-state", `${C}/${name}`, { job: name });
    await orderNet(e, C, at(310 / 1440));
    expect(await r.rows()).toHaveLength(1);
  });
});

