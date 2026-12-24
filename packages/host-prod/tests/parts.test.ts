import { describe, expect, it } from "vitest";
import { sidra, faded } from "../../brand-kit/tests/brands";
import { brandKitPart } from "../src/kit-part";
import { messagesPart } from "../src/messages-part";
import { enqueue, workRound } from "@payroll/marketing-queue";
import { FINISH_KIND, queuedFinishJobs } from "../src/finish-jobs";
import { finishHandler } from "../src/handlers";
import { storePeople } from "../src/people";
import { CLIENT, OTHER, freshDb, host } from "./kit";

const at = () => new Date().toISOString();

describe("the brand kit part", () => {
  it("builds a kit once for a key and keeps its files", async () => {
    const h = await host(await freshDb());
    const part = brandKitPart(h.ports.store, h.ports.files, at);
    const a: any = await part.build(CLIENT, { key: "kit-1",
      identity: sidra });
    expect(a.ok).toBe(true);
    expect(a.replayed).toBe(false);
    expect(a.files.length).toBeGreaterThan(5);
    const b: any = await part.build(CLIENT, { key: "kit-1",
      identity: sidra });
    expect(b).toMatchObject({ ok: true, replayed: true });
    expect(b.files).toEqual(a.files);
    const other: any = await part.build(CLIENT, { key: "kit-1",
      identity: faded });
    expect(other.ok).toBe(false);
    await h.close();
  }, 180_000);
  it("keeps the full kit: signage and every matrix path", async () => {
    const h = await host(await freshDb());
    const part = brandKitPart(h.ports.store, h.ports.files, at);
    const a: any = await part.build(CLIENT, { key: "kit-full",
      identity: sidra });
    expect(a.ok).toBe(true);
    const have = new Set<string>(a.files.map((f: { path: string }) =>
      f.path));
    const m = JSON.parse(a.manifest);
    const pend = new Set<string>(m.pending.map((p: { path: string }) =>
      p.path));
    expect([...have].some((p) => p.startsWith("signage/"))).toBe(true);
    const all = Object.values(m.matrix).flat() as string[];
    expect(all.length).toBeGreaterThan(50);
    for (const p of all) expect(have.has(p) || pend.has(p)).toBe(true);
    await h.close();
  }, 120_000);
  it("refuses a brand off its checks with the package's reasons",
    async () => {
      const h = await host(await freshDb());
      const part = brandKitPart(h.ports.store, h.ports.files, at);
      const r: any = await part.build(CLIENT, { key: "kit-2",
        identity: faded });
      expect(r).toMatchObject({ ok: false, code: "kit-refused" });
      expect(String(r.message)).toMatch(/contrast|legible|palette/i);
      const bad: any = await part.build(CLIENT, { key: "kit-3",
        identity: { nope: true } });
      expect(bad).toMatchObject({ ok: false, code: "kit-refused" });
      await h.close();
    }, 180_000);
});

describe("the people port and the senders", () => {
  const customer = (client: string) => ({ client, id: "cust-1",
    nameData: "A Customer", reach: { channel: "email" as const,
      addressData: "cust@example.test" } });
  it("keeps customers and consents for the client alone", async () => {
    const h = await host(await freshDb());
    const p = storePeople(h.ports.store);
    expect((await p.saveCustomer(CLIENT, customer(CLIENT) as never)).ok)
      .toBe(true);
    expect((await p.saveCustomer(CLIENT, customer(OTHER) as never) as any)
      .code).toBe("client-mismatch");
    expect((await p.consent(CLIENT, "cust-1", "marketing-email")).ok)
      .toBe(false);
    await p.saveConsent(CLIENT, { client: CLIENT, customer: "cust-1",
      consent: "marketing-email", givenAt: at(), how: "form" } as never);
    expect((await p.consent(CLIENT, "cust-1", "marketing-email")).ok)
      .toBe(true);
    expect((await p.customer(OTHER, "cust-1")).ok).toBe(false);
    await h.close();
  });
  it("a sender that is off or unset answers not connected, by name",
    async () => {
      const h = await host(await freshDb());
      const part = messagesPart({ ports: h.ports, vendors: h.vendors,
        config: h.config, worker: h.capabilities.worker });
      for (const channel of ["email", "whatsapp"] as const) {
        const r: any = await part.send(CLIENT, { key: "m-1", channel,
          campaign: "c-1", audience: ["cust-1"], body: "hello",
          template: "t" });
        expect(r).toMatchObject({ ok: false, code: "not-connected" });
        expect(r.message).toContain(channel);
      }
      expect((h.ports.people as any)).toBeDefined();
      await h.close();
    });
  it("no 4uf: a connected sender is never handed a campaign", async () => {
    const h = await host(await freshDb());
    const sent: unknown[] = [];
    const sender = { send: async (...x: unknown[]) => sent.push(x) };
    const part = messagesPart({ ports: h.ports, config: h.config,
      vendors: { ...h.vendors, email: sender, whatsapp: sender } as never,
      worker: h.capabilities.worker });
    for (const channel of ["email", "whatsapp"] as const) {
      const r: any = await part.send(CLIENT, { key: "m-2", channel,
        campaign: "c-1", audience: ["cust-1"], body: "hello",
        template: "t" });
      expect(r).toMatchObject({ ok: false, code: "send-refused" });
      expect(r.message).toMatch(/4uf/);
    }
    expect(sent).toEqual([]);
    await h.close();
  });
});

describe("the jobs of finishing", () => {
  it("are found by key from another process, and settle", async () => {
    const db = await freshDb();
    await (await host(db)).close();
    const now = () => Date.now();
    const push = async (w: any) => enqueue(db, now, { id: `u-${w.key}`,
      client: w.client, kind: w.kind, uniqueKey: w.key,
      payload: w.payload });
    const a = queuedFinishJobs(db, push, now, { pollMs: 20 });
    const b = queuedFinishJobs(db, push, now, { pollMs: 20 });
    const job: any = { id: "j1", client: CLIENT, piece: "p1", key: "k1",
      act: "export", engine: "blender", state: "running", at: at() };
    await a.start(job, async (j) => j, { job, run: {} as never,
      input: { piece: "p1", timeline: "t" } });
    expect((await b.byKey(CLIENT, "p1", "k1"))!.state).toBe("running");
    expect((await b.byId(CLIENT, "j1"))!.id).toBe("j1");
    const done = workRound({ db, now, id: "w", slots: 1,
      handlers: { [FINISH_KIND]: finishHandler(async (p) => ({ ...p.job,
        state: "done" })) } });
    expect((await a.wait(CLIENT, "j1"))!.state).toBe("done");
    await done;
    expect((await b.byId(CLIENT, "j1"))!.state).toBe("done");
    expect(await b.byKey(OTHER, "p1", "k1")).toBeNull();
  });
});
