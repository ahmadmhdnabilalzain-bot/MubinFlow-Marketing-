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
import { AUTO_STEPS, CLIENT_STEPS } from "../src/order-steps";
import { memoryRecords } from "../src/records";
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
  const env = () => ({ records, ports: {},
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

const social = (pieces: object[], more = {}) =>
  ({ step: "make", since: at(0), made: true, pieces, ...more });
const piece = (status: string, check = "passed", more = {}) =>
  ({ id: "p1", status, check, ...more });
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
  "ads-order": ADS_STEPS.map((step) => ({ step, since: at(0), failures: {},
    held: {}, creatives: {} })),
  "search-order": paid(SEARCH_STEPS.map((s) => s.id)).map((id) => ({
    paid: true, monthly: true, findings: [], done: SEARCH_STEPS.slice(0,
      SEARCH_STEPS.findIndex((s) => s.id === id)).map((s) => s.id) }))
    // a step that does not apply to this order leaves it finished
    .filter((o) => nextStep(o as never) !== null),
  "schedule-order": [{ step: "post", since: at(0), planned: {}, sent: {} }],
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
      "stuck o1 make", "order o1", "x", at(0), "run"))).toBe(true);
    expect(await quiet(still, (r) => r.records.put("senior-queue",
      `${C}/triage/social-order:o1/x`, { status: "open", at: at(0),
        reasons: [] }))).toBe(true);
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
    expect(await r.rows()).toHaveLength(2);
  });

  it("a clock: near, a planned date or a review window", async () => {
    const job = (hours: number) => (r: ReturnType<typeof rig>) =>
      r.records.put("job-state", `${C}/social-order:o1`, {
        job: "social-order:o1", nextTryAt: at(hours / 24) });
    expect(await quiet(still, job(2))).toBe(true);
    expect(await quiet(still, job(168))).toBe(false);
    expect(await quiet(social([piece("waiting", "passed",
      { shownAt: at(0) })], { answerHours: 72 }))).toBe(true);
    expect(await quiet({ ...still, scripts: { openedAt: at(0),
      deadline: at(9), videoFrom: at(9) } })).toBe(true);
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
});
