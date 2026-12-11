import { describe, expect, it } from "vitest";
import { marketingQueue } from "../../../src/marketing";
import { peopleRig, storePost } from "./people-kit";

const shown = (a: any) => ({ action: a.id, hash: a.payload.hash });
const rel = (r: any, a: any, q = r.queue) =>
  q.release({ session: r.owner, client: r.client, shown: [shown(a)] });
const piece = (id: string) => ({ id, kind: "text" as const,
  lines: ["مرحباً بكم"], audience: "a", channel: "c", intent: "i" });

describe("the gate on the release path", () => {
  it("lets an action with no Arabic through and keeps no record",
    async () => {
      const r = await peopleRig();
      const a = await storePost(r, 1);
      expect((await rel(r, a)).ok).toBe(true);
      const g: any = await r.host.ports.store.get(r.client, "gate-result",
        a.id);
      expect(g.ok).toBe(false);
    });
  it("holds an Arabic action with no model, and records why", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1, { carriesArabic: true });
    const q = marketingQueue(r.ports as any, r.settings,
      { ports: {}, pieceOf: async (x) => piece(x.id) });
    const out: any = await rel(r, a, q);
    expect(out).toMatchObject({ ok: false, code: "rule-refused" });
    expect(out.message).toContain("held: no model");
    const g: any = await r.host.ports.store.get(r.client, "gate-result",
      a.id);
    expect(g.record).toMatchObject({ status: "held", held: "held: no model" });
    const l: any = await r.host.ports.store.list(r.client, "release");
    expect(l.records).toHaveLength(0);
  });
  it("holds an Arabic action whose words cannot be found", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1, { carriesArabic: true });
    const out: any = await rel(r, a);
    expect(out.ok).toBe(false);
    expect(out.message).toContain("held");
  });
  it("runs the configured hook on every release", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1, { carriesArabic: true });
    const seen: string[] = [];
    const q = marketingQueue(r.ports as any, r.settings, { ports: {},
      pieceOf: async (x) => { seen.push(x.id); return { ...piece(x.id),
        lines: ["Hello"] }; } });
    expect((await rel(r, a, q)).ok).toBe(true);
    expect(seen).toEqual([a.id]);
    const g: any = await r.host.ports.store.get(r.client, "gate-result",
      a.id);
    expect(g.record.status).toBe("released");
  });
});
