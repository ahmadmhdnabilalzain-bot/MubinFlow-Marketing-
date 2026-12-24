// Nothing is published to a client's channel without their own yes and
// the payment on record (LEDGER 4kv).
import { describe, expect, it, vi } from "vitest";
import { deliveryGate } from "../src/publish-gate";

type Rows = Record<string, unknown[]>;
const store = (rows: Rows, release?: unknown) => ({
  list: async (_c: string, kind: string, keep: (r: any) => boolean) =>
    ({ ok: true, records: (rows[kind] ?? []).filter(keep)
      .map((record) => ({ record })) }),
  get: async () => release ? { ok: true, record: release }
    : { ok: false },
}) as never;
const paid = [{ state: "paid" }];
const act = (by: unknown) => [{ payload: { type: "post", ref: "p1" },
  allowedBy: by }];
const person = act({ by: "person", release: "r1" });
const theirs = { personKind: "client" };

async function send(s: never) {
  const publish = vi.fn(async () => ({ ok: true }));
  const r: any = await deliveryGate({ publish } as never, s).publish(
    {} as never, "c", { post: { id: "p1" } } as never);
  return { r, sent: publish.mock.calls.length };
}

describe("the publishing worker's connector", () => {
  it("sends with the client's release and the payment", async () => {
    expect((await send(store({ "signup-order": paid, action: person },
      theirs))).sent).toBe(1);
  });
  it.each([
    ["not paid", store({ action: person }, theirs)],
    ["no action", store({ "signup-order": paid })],
    ["our operator's release", store({ "signup-order": paid,
      action: person }, { personKind: "operator" })],
    ["a withdrawn release", store({ "signup-order": paid, action: person },
      { ...theirs, withdrawnAt: "2026-12-24T00:00:00Z" })],
    ["silence", store({ "signup-order": paid,
      action: act({ by: "silence-rule" }) })],
    ["an agent alone", store({ "signup-order": paid,
      action: act({ by: "alone" }) })],
  ])("planted, %s: nothing is sent", async (_n, s) => {
    const got = await send(s);
    expect(got.sent).toBe(0);
    expect(got.r).toMatchObject({ ok: false, code: "not-permitted" });
  });
});
