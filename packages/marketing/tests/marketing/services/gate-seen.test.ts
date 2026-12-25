// The release gate's ruler reads the order's signed brief, the client's
// own words and the piece (gate-seen.ts); only a piece of no order goes
// without a brief, and says so.
import { describe, expect, it } from "vitest";
import { marketingGateSeen } from
  "../../../src/marketing/services/gate-seen";

const doc = (jobNumber: string, artifact: string, body: object) =>
  ({ jobNumber, body, envelope: { artifact, version: 1,
    status: "signed-off", clientApproval: {} } });
const rows: Record<string, any[]> = {
  "intake-chat": [{ client: "c1", turns: [{ from: "client",
    text: "no red, please", at: "2026-12-01T00:00:00Z" }] }],
  job: [{ number: "J1" }],
  document: [doc("J1", "client-brief", { goal: "walk-ins" }),
    doc("J1", "copy-deliverable", {})],
  post: [{ id: "p1", words: "Come in today.\nFriday too.",
    builtFrom: [{ artifact: "copy-deliverable", version: 1 }] },
  { id: "p2", words: "Your password was changed.", builtFrom: [] }],
  action: [{ id: "a1", client: "c1", jobNumber: "J1",
    payload: { type: "post", ref: "p1" } },
  { id: "old", client: "c1", payload: { type: "post", ref: "p1" } },
  { id: "notice", client: "c1", payload: { type: "post", ref: "p2" } }],
};
const all = (kind: string) => rows[kind] ?? [];
const store = {
  get: async (_c: string, kind: string, id: string) => {
    const record = all(kind).find((r) => r.id === id);
    return record ? { ok: true, record } : { ok: false };
  },
  list: async (_c: string, kind: string, keep?: (r: any) => boolean) =>
    ({ ok: true, records: all(kind).filter((r) => !keep || keep(r))
      .map((record) => ({ record })) }),
} as never;

describe("what the gate's ruler reads", () => {
  it("is the order's brief, the client's words and the piece",
    async () => {
      const got = await marketingGateSeen(store, "c1", "a1");
      expect(got.brief).toContain("walk-ins");
      expect(got.client).toContain("no red, please");
      expect(got.work).toBe("Come in today.\nFriday too.");
    });
  it("finds a queued piece's order through what it was built from",
    async () => {
      expect((await marketingGateSeen(store, "c1", "old")).brief)
        .toContain("walk-ins");
    });
  it("says so where no order is tied to it", async () => {
    const got = await marketingGateSeen(store, "c1", "notice");
    expect(got.brief).toBe("No order is tied to this.");
    expect(got.work).toBe("Your password was changed.");
  });
  it("refuses aloud with no work", async () => {
    await expect(marketingGateSeen(store, "c1", "none")).rejects
      .toThrow(/no action none/);
  });
});
