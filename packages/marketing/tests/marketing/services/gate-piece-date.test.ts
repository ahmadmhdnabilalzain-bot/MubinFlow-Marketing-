// LEDGER 5dp: a piece with no job is ruled with the words of the order
// running when it was made, of its service.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";
import { marketingGateSeen }
  from "../../../src/marketing/services/gate-seen";

const order = (id: string, service: string, start: string, paid: string) =>
  ({ id, state: "paid", service, paidAt: `${paid}T09:00:00.000Z`,
    period: { start, days: 30 } });
const chat = (o: string, service: string, text: string) => ({ client: "c1",
  order: o, service, turns: [{ from: "client", text,
    at: "2026-10-20T09:00:00.000Z" }] });

function store(doc: { period?: string; date?: string } | undefined) {
  const kinds: Record<string, any[]> = {
    // the orders have their jobs; the piece names none
    job: ["o1", "o2", "o3"].map((o, i) =>
      ({ number: `C-0001-J00${i + 1}`, order: o })),
    "signup-order": [
      order("o1", "organic-social", "2026-11-01", "2026-10-25"),
      order("o2", "organic-social", "2026-12-01", "2026-11-25"),
      order("o3", "website", "2026-11-01", "2026-11-01")],
    "intake-chat": [chat("o1", "organic-social", "NOVEMBER"),
      chat("o2", "organic-social", "DECEMBER"),
      chat("o3", "website", "SITE")],
    document: [...[1, 2, 3].map((n) => ({ jobNumber: `C-0001-J00${n}`,
      envelope: { artifact: "client-brief", version: 1,
        status: "signed-off", clientApproval: {} },
      body: { goal: `BRIEF-${n}` } })),
    ...doc ? [{ period: doc.period, envelope: {
      artifact: "content-calendar", version: 1,
      date: doc.date ?? "2026-10-01" }, body: {} }] : []],
    post: [{ id: "p1", words: "Come in today.",
      builtFrom: [{ artifact: "content-calendar", version: 1 }] }],
    action: [{ id: "a1", client: "c1", dueAt: "2026-12-20T09:00:00.000Z",
      payload: { type: "post", ref: "p1" } }] };
  return new Proxy(marketingMemoryStore(), { get: (s, k) => {
    if (k === "get") {
      return (c: string, kind: string, key: string) => {
        const record = kinds[kind]?.find((r) => r.id === key);
        return record ? Promise.resolve({ ok: true, record, version: 1 })
          : s.get(c, kind as never, key);
      };
    }
    if (k !== "list") return Reflect.get(s, k);
    return (c: string, kind: string, keep?: (r: any) => boolean) =>
      kind in kinds
        ? Promise.resolve({ ok: true, records: kinds[kind]!
          .filter((r) => !keep || keep(r))
          .map((record) => ({ record, version: 1 })) })
        : s.list(c, kind as never, keep as never);
  } }) as never;
}

const seen = async (doc?: { period?: string; date?: string }) => {
  const got = await marketingGateSeen(store(doc), "c1", "a1");
  return `${got.brief}\n${got.client}`;
};

describe("a piece of no job at the release gate", () => {
  it("is of the order its period falls in", async () => {
    const got = await seen({ period: "2026-11-01-30d" });
    expect(got).toContain("NOVEMBER");
    expect(got).toContain("BRIEF-1");
    expect(got).not.toMatch(/DECEMBER|SITE/);
  });
  it("with no period, of the order running when it was made", async () => {
    const got = await seen({ date: "2026-12-05" });
    expect(got).toContain("DECEMBER");
    expect(got).toContain("BRIEF-2");
    expect(got).not.toMatch(/NOVEMBER|SITE/);
  });
  it("of no known date, is held", async () => {
    await expect(seen()).rejects.toThrow(/orders cannot be told/);
  });
});
