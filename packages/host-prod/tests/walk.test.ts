import { delayed, delayMatter, queuedMessages }
  from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import { workRound } from "@payroll/marketing-queue";
import { BUILD_DONE, serviceHost } from "../src";
import { freshDb, host } from "./kit";

const C = "walk-bakery";
const OWNER = { userId: "u-owner", name: "Owner", role: "client-owner" };
const OP = { userId: "u-op", name: "Op", role: "operator" };
/** A test sets the table from the demonstration fixture; a real
 * operator sets their own. */
const priced = async (h: Awaited<ReturnType<typeof host>>) => {
  const r: any = await h.operator.costTable(OP,
    marketingFixture("cost-table"));
  if (!r.ok) throw new Error(r.message);
};
const own = (name: string, extra: object = {}) => ({
  ...marketingFixture(name), client: C, ...extra });

/** What sign-up and set-up write for a client: its own records. */
async function setUp(h: Awaited<ReturnType<typeof host>>) {
  const s = h.ports.store;
  const rec = own("period-budget") as unknown as { period: string };
  for (const [c, r] of [["period-budget", rec],
    ["content-choice", own("content-choice")],
    ["scope", own("scope", { period: rec.period })],
    ["settings", own("client-settings")],
    ["profile", own("client-profile")]] as const) {
    const w = await s.create(C, c, r as never);
    if (!w.ok) throw new Error(`${c}: ${w.message}`);
  }
  return rec.period;
}

/** The period's own order, paid: nothing runs before it (5dw). */
async function paid(h: Awaited<ReturnType<typeof host>>) {
  const w = await h.ports.store.create(C, "signup-order", { id: "o1",
    client: C, tier: "standard", period: { start: "2026-12-01",
      end: "2026-12-31", days: 31 }, lines: [{ kind: "service",
      description: "Period", quantity: 1, unitFils: 100, netFils: 100 }],
    netFils: 100, grossFils: 100, state: "paid", notices: [],
    createdAt: "2026-12-06T08:00:00.000Z" } as never);
  if (!w.ok) throw new Error(w.message);
}

describe("a walk on the built host", () => {
  it("is refused with a named reason while the client is not opened",
    async () => {
      const h = await host(await freshDb());
      const period = await setUp(h);
      const w = await serviceHost(h, BUILD_DONE).walk({ client: C, period,
        owner: "t", parallel: 1, maxRuns: 2 });
      expect(w.ok).toBe(false);
      if (!w.ok) expect(w.message).toContain("not opened");
      await h.openClient(C, OWNER);
      const w2 = await serviceHost(h, BUILD_DONE).walk({ client: C, period,
        owner: "t", parallel: 1, maxRuns: 2 });
      expect(w2.ok).toBe(false);
      if (!w2.ok) expect(w2.message).toContain("not priced");
      await h.close();
    });
  it("opens a client once, with the operator's tables and no sample",
    async () => {
      const h = await host(await freshDb());
      await setUp(h);
      await priced(h);
      const a: any = await h.openClient(C, OWNER);
      const b: any = await h.openClient(C, OWNER);
      expect(a).toMatchObject({ ok: true, already: false });
      expect(b).toMatchObject({ ok: true, already: true });
      for (const c of ["cost-table", "default-mix", "published-figures",
        "switch"] as const) {
        const l = await h.ports.store.list(C, c);
        expect(l.ok && l.records.length).toBe(1);
      }
      const pub: any = await h.ports.store.list(C, "published-figures");
      expect(pub.records[0].record.rows).toEqual([]);
      const nobody: any = await h.openClient("no-profile-co", OWNER);
      expect(nobody.code).toBe("no-profile");
      await h.close();
    });
  it("puts an agent run on the queue, and a worker runs it with its tools",
    async () => {
      const seen: string[] = [];
      const session = { run: async (r: any) => {
        const t = await r.dispatch("artifact_read", { client: C,
          artifact: "client-brief" });
        seen.push(t.text);
        return { reason: "finished", turns: 1, costMicros: 10,
          usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
      } };
      const db = await freshDb();
      const h = await host(db, { session: session as never });
      const period = await setUp(h);
      await priced(h);
      await h.openClient(C, OWNER);
<<<<<<< HEAD
      // the client was told of a stop: a walk that runs says it moves again
      const told = pgRecords(h.db, h.time.iso);
      await delayed({ host: serviceHost(h), records: told } as never, C, {
        matter: delayMatter("stopped-scope", ""), at: h.time.iso(),
        team: true });
      const moving = async () => (await queuedMessages(told, C))
        .filter((m) => /moving again/.test(m.en)).length;
      expect(await moving()).toBe(0);
||||||| merged common ancestors
=======
      await paid(h);
>>>>>>> origin/claude/w-fourth-join
      const stop = new AbortController();
      const loop = (async () => {
        while (!stop.signal.aborted) {
          await workRound({ db, now: h.time.ms, handlers:
            h.queue.handlers, id: "w", slots: 2, settings:
            h.queue.settings });
          await new Promise((r) => setTimeout(r, 25));
        }
      })();
      const w = await serviceHost(h, BUILD_DONE).walk({ client: C, period,
        owner: "t", parallel: 1, maxRuns: 1 });
      stop.abort(); await loop;
      const units = await db.query("select kind, state, payload from "
        + "queue_units where kind = 'agent-run'");
      expect(units.rows.length).toBeGreaterThan(0);
      expect(units.rows[0]!.state).toBe("done");
      expect((units.rows[0]!.payload as any).run.client).toBe(C);
      expect(seen[0]).not.toContain("the tool host failed");
      expect(w.ok).toBe(true);
      expect(await moving()).toBe(1);
      await h.close();
    }, 60_000);
});
