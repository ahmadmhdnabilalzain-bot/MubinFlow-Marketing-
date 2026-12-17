import { describe, expect, it } from "vitest";
import { marketingHotList } from "../../../src/marketing/services/hot-list";

type R = Record<string, unknown>;
const task = (client: string, id: string, o: R = {}) => ({ id, client,
  agent: "copywriter", artifact: "content-calendar", step: "start",
  todo: "x", builtFrom: [], period: "2026-12-01-31d", version: 1,
  state: "queued", createdAt: "2026-12-01T08:00:00Z", ...o });
const report = (colour: string) => ({ key: undefined, body:
  { overall: { colour } }, envelope: { artifact: "status-report",
    version: 1, openItems: [] } });
const cal = (due: string) => ({ key: undefined, body: {},
  envelope: { artifact: "content-calendar", version: 1,
    openItems: [{ item: "x", owner: "client", due }] } });

function reads(w: Record<string, { t: R[]; d: R[] }>) {
  return { list: async (c: string, k: string) => ({ ok: true,
    records: (k === "task" ? w[c]!.t : w[c]!.d).map((record) =>
      ({ record, version: 1 })) }) } as never;
}

describe("hot list", () => {
  const w = {
    a: { t: [task("a", "a1", { createdAt: "2026-12-02T08:00:00Z" })],
      d: [cal("2026-12-20"), report("green")] },
    b: { t: [task("b", "b1"), task("b", "b2", { state: "done" })],
      d: [cal("2026-12-15"), report("red")] },
    c: { t: [task("c", "c1"), task("c", "c2", { state: "blocked",
      blockedReason: "budget", blockedAt: "2026-12-03T08:00:00Z" })],
    d: [cal("2026-12-15"), report("amber")] },
  };
  it("blocked first, then due, risk and age; done absent", async () => {
    const r = await marketingHotList(reads(w), ["a", "b", "c"]);
    if (!r.ok) throw new Error("no");
    expect(r.rows.map((x) => x.task)).toEqual(["c2", "b1", "c1", "a1"]);
    expect(r.rows[0]?.blockedReason).toBe("budget");
  });
  it("age breaks a tie in due date and risk", async () => {
    const t = { d: [cal("2026-12-15"), report("red")],
      t: [task("a", "new", { createdAt: "2026-12-05T00:00:00Z" }),
        task("a", "old")] };
    const r = await marketingHotList(reads({ a: t }), ["a"]);
    if (!r.ok) throw new Error("no");
    expect(r.rows.map((x) => x.task)).toEqual(["old", "new"]);
  });
});
