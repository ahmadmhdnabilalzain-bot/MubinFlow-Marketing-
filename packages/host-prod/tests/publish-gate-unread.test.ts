// Publishing needs the client's yes and the payment on record: where
// either cannot be read, neither stands and nothing is published.
import { describe, expect, it } from "vitest";
import { postFacts } from "../src/publish-gate";

const down = { ok: false, code: "transaction-failed", message: "down" };
const rows = (records: unknown[]) => ({ ok: true,
  records: records.map((record) => ({ record })) });
const one = (record: unknown) => ({ ok: true, record });
const post = { id: "p1", builtFrom: [{ artifact: "content-calendar",
  version: 1 }] };
const facts = (lost: string) => postFacts({
  list: async (_c: string, k: string) => k === lost ? down : rows(
    k === "document" ? [{ jobNumber: "C-9999-J001" }]
      : [{ allowedBy: { by: "person", release: "r1" },
        payload: { type: "post", ref: "p1" } }]),
  get: async (_c: string, k: string) => k === lost ? down : one(
    k === "job" ? { order: "o1" } : k === "release"
      ? { personKind: "client" } : { state: "paid" }),
} as never, "demo-bakery", post as never);

describe("the publish gate", () => {
  it("lets through what is read, approved and paid", async () => {
    expect(await facts("nothing"))
      .toEqual({ approved: true, paid: true });
  });
  it.each(["document", "job", "signup-order"])(
    "takes an unread %s for unpaid", async (k) => {
      expect((await facts(k)).paid).toBe(false);
    });
  it.each(["action", "release"])("takes an unread %s for no yes",
    async (k) => {
      expect((await facts(k)).approved).toBe(false);
    });
});
