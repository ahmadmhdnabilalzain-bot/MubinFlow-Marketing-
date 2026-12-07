// Finishing on the queue: a render lost with its worker runs once
// more, under the same key, and leaves one record of the act.
import { describe, expect, it } from "vitest";
import {
  marketingFinishAct, marketingTaskId, marketingTodoOf, type FinishRunner,
} from "@payroll/marketing/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import { workRound } from "@payroll/marketing-queue";
import { PERIOD, storeDoc } from
  "../../marketing/tests/marketing/services/m2a-kit";
import { CLIENT, freshDb, hand, host } from "./kit";

const signed = { signOff: { by: "creative-director", date: "2026-12-06" } };
const ON = { queue: { leaseMs: 1000, dailyBudgetMicros: 20_000_000, slots: 4,
    idleMs: 50 } };
const answer = (q: { client: string }) => ({ ok: true as const, out: {
  frames: [], measures: {}, device: "cpu", machineMs: 4000,
  file: `${q.client}/media/film.mp4` } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
type H = Awaited<ReturnType<typeof host>>;

async function asker(h: H, agent: string, artifact: string) {
  const step = { kind: "start", artifact, version: 1, period: PERIOD,
    by: agent, key: "k1" } as MarketingStep;
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: artifact as never, step: "start",
    version: 1, key: "k1", todo: marketingTodoOf(step), builtFrom: [],
    period: PERIOD, state: "running" as const,
    createdAt: "2026-12-06T09:00:00.000Z" };
  await h.ports.store.create(CLIENT, "task", task);
  return h.queue.tools.forRun({ client: CLIENT, agent: agent as never,
    task, step });
}
const rig = (h: H) => ({ ports: h.ports }) as never;
const fin = (tl: string, act: string, key: string) => ({ client: CLIENT,
  act, piece: "k1", key, timeline: tl });
const said = (a: any) => a.ok ? "" : String(a.message);

describe("film_finish on the queue", () => {
  it("a render lost with its worker runs again and is recorded once",
    async () => {
      const db = await freshDb();
      const calls = { a: 0, b: 0 };
      let die!: () => void;
      const lost = new Promise<never>((_, no) => { die = () => no(
        new Error("the process died")); });
      const a: FinishRunner = async () => { calls.a++; return lost; };
      const b: FinishRunner = async (q) => { calls.b++; return answer(q); };
      const now = hand();
      const ha = await host(db, { now, finishing: { runner: a } }, ON);
      const hb = await host(db, { now, finishing: { runner: b },
        migrate: false }, ON);
      const tl = await ha.ports.files.put(CLIENT, { purpose: "other",
        extension: "json", bytes: new TextEncoder().encode("{}") });
      if (!tl.ok) throw new Error(tl.message);
      await storeDoc(rig(ha), "production-plan", 1, "signed-off", signed);
      const editor = await asker(ha, "film-editor", "rough-cut");
      const first: any = await editor.call("film_finish" as never,
        fin(tl.ref, "conform", "key-conf-01") as never);
      expect(first.output.state).toBe("running");
      // Worker A takes the unit and is lost in the render: no heartbeat.
      const doomed = workRound({ db, now, id: "A",
        handlers: ha.queue.handlers, slots: 1,
        settings: ha.queue.settings }).catch(() => 0);
      for (let i = 0; i < 100 && calls.a === 0; i++) await sleep(20);
      expect(calls.a).toBe(1);
      // Its lease lapses (the hand moves); the other process takes it.
      now.add(2000);
      const keyed: any = await editor.call("film_finish" as never,
        fin(tl.ref, "conform", "key-conf-01") as never);
      expect(keyed.output).toMatchObject({ replayed: true,
        state: "running" });
      const n = await workRound({ db, now, id: "B",
        handlers: hb.queue.handlers, slots: 1,
        settings: hb.queue.settings });
      expect(n).toBe(1);
      const hbEditor = await asker(hb, "film-editor", "rough-cut");
      const w: any = await hbEditor.call("film_finish" as never,
        { client: CLIENT, act: "wait", piece: "k1",
          job: first.output.job } as never);
      expect(w.output).toMatchObject({ state: "done", device: "cpu",
        machineMs: 4000 });
      // Recorded before a crash, run again: the key keeps it to one.
      const unit = await db.query("select payload from queue_units "
        + "where kind = 'finish-act'");
      const again = await marketingFinishAct({ ports: hb.ports,
        runner: b }, unit.rows[0]!.payload as never);
      expect(again.state).toBe("done");
      die(); await doomed;
      expect(calls).toEqual({ a: 1, b: 2 });
      const acts = await ha.ports.store.list(CLIENT, "finishing-act",
        () => true);
      expect(acts.ok && acts.records.map((x) => x.record.outcome))
        .toEqual(["done"]);
      const key = await db.query("select state, lease_losses from "
        + "queue_units where kind = 'finish-act'");
      expect(key.rows).toEqual([{ state: "done", lease_losses: 1 }]);
      expect(said(await editor.call("film_finish" as never,
        { ...fin(tl.ref, "export", "key-conf-01"),
          profile: "instagram.reel" } as never)))
        .toMatch(/key-used/);
      await ha.close(); await hb.close();
    });
});
