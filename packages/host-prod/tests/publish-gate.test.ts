// Nothing is published to a client's channel without their own yes and
// the payment on record (LEDGER 4kv).
import { describe, expect, it, vi } from "vitest";
import { isOwnOrder } from "@payroll/marketing-worker-service/own-order";
import { deliveryGate } from "../src/publish-gate";

type Rows = Record<string, unknown[]>;
const doc = [{ jobNumber: "J1", envelope: { status: "released",
  artifact: "content-calendar", version: 1 } }];
const store = (rows: Rows, release?: unknown, state = "paid",
  order = "o1") => ({
  list: async (_c: string, kind: string, keep: (r: any) => boolean) =>
    ({ ok: true, records: ({ document: doc, ...rows }[kind] ?? [])
      .filter(keep).map((record) => ({ record })) }),
  get: async (_c: string, kind: string, id: string) => {
    if (kind === "job") return { ok: true, record: { order } };
    if (kind === "signup-order") {
      return id === order ? { ok: true, record: { state } } : { ok: false };
    }
    return release ? { ok: true, record: release } : { ok: false };
  },
}) as never;
const act = (by: unknown) => [{ payload: { type: "post", ref: "p1" },
  allowedBy: by }];
const person = act({ by: "person", release: "r1" });
const theirs = { personKind: "client" };

async function send(s: never) {
  const publish = vi.fn(async () => ({ ok: true }));
  const r: any = await deliveryGate({ publish } as never, s).publish(
    {} as never, "c", { post: { id: "p1", builtFrom: [{
      artifact: "content-calendar", version: 1 }] } } as never);
  return { r, sent: publish.mock.calls.length };
}

const silent = (hours: number) => act({ by: "silence-rule", hours });

describe("the publishing worker's connector", () => {
  it("sends nothing while a talk is not confirmed", async () => {
    const open = [{ id: "talk-1", state: "open", turns: [],
      jobNumber: "J1" }];
    const out = await send(store({ action: person, consult: open }, theirs));
    expect(out.sent).toBe(0);
    expect(out.r.message).toContain("talk-1");
  });
  it("sends with the client's release and that order's payment", async () => {
    expect((await send(store({ action: person }, theirs))).sent).toBe(1);
  });
  it("sends on the client's 48 hour silence", async () => {
    expect((await send(store({ action: silent(48) }))).sent).toBe(1);
  });
  it("sends our own post on the owner's yes, unpaid", async () => {
    const own = "mubinflow-social-1";
    expect(isOwnOrder(own)).toBe(true);
    expect((await send(store({ action: person },
      { personKind: "operator" }, "awaiting-payment", own))).sent)
      .toBe(1);
  });
  it.each([
    ["this order not paid", store({ action: person }, theirs,
      "awaiting-payment")],
    ["no action", store({})],
    ["our operator's release", store({ action: person },
      { personKind: "operator" })],
    ["a withdrawn release", store({ action: person },
      { ...theirs, withdrawnAt: "2026-12-24T00:00:00Z" })],
    ["a shorter silence", store({ action: silent(24) })],
    ["an agent alone", store({ action: act({ by: "alone" }) })],
  ])("planted, %s: nothing is sent", async (_n, s) => {
    const got = await send(s);
    expect(got.sent).toBe(0);
    expect(got.r).toMatchObject({ ok: false, code: "not-permitted" });
  });
});

// The monthly calendar is no job: its order is the client's sign-up
// order for that period (4nr).
describe("a post built from the monthly calendar", () => {
  const monthly = [{ period: "2026-12-07-30d", envelope: {
    status: "released", artifact: "content-calendar", version: 1 } }];
  const order = (start: string) => ({ id: `c-${start}-30d`, client: "c",
    period: { start, end: start, days: 30 } });
  const run = (start: string, state: string) => send(store({
    action: person, document: monthly, "signup-order": [order(start)] },
  theirs, state, `c-${start}-30d`));

  it("goes out when that period's order is paid", async () => {
    expect((await run("2026-12-07", "paid")).sent).toBe(1);
  });
  it("planted, that order not paid: nothing is sent", async () => {
    expect((await run("2026-12-07", "awaiting-payment")).sent).toBe(0);
  });
  it("planted, only another period paid: nothing is sent", async () => {
    expect((await run("2027-01-06", "paid")).sent).toBe(0);
  });
});
