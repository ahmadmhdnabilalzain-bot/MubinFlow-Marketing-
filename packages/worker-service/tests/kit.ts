// What the proofs share: a moving clock, a pilot over a run folder, made-up
// clients, and a recording stand-in for the readers of platform figures.
import "../../../tools/lib/gen-loop-open-testkit.mjs";
import { marketingGulfDate, type MarketingClock }
  from "@payroll/marketing/marketing";
import { openPilot, type Pilot, type PilotOptions }
  from "@payroll/marketing-pilot";
import { sessions, enterIntake } from "../../pilot/src/enter";
import { seedClient } from "../../pilot/src/seed";
import {
  ROOT, decisionsOf, pinnedClock, scripted, tempRun,
} from "../../pilot/tests/kit";
import type { JobPorts, JobResult, ServiceHost } from "../src/types";
import { pilotHost } from "../src/pilot-host";

export { ROOT, decisionsOf, scripted, tempRun };

/** A clock the test moves, in hours or to an instant. */
export function movingClock(start: string) {
  let t = Date.parse(start);
  const clock: MarketingClock = {
    now: async () => ({ ok: true as const,
      instant: new Date(t).toISOString() }),
    localDate: async () => ({ ok: true as const,
      date: marketingGulfDate(new Date(t).toISOString()) }),
  };
  return { clock, hours: (h: number) => { t += h * 3_600_000; },
    minutes: (m: number) => { t += m * 60_000; },
    to: (iso: string) => { t = Date.parse(iso); },
    at: () => new Date(t).toISOString() };
}

export async function open(o: Partial<PilotOptions> = {}): Promise<Pilot> {
  const r = await openPilot({ folder: o.folder ?? tempRun(), root: ROOT,
    session: scripted(), clock: pinnedClock(), ...o });
  if (!r.ok) throw new Error(r.message);
  return r.pilot;
}

/** A made-up client with its intake in, ready to be walked. */
export async function addClient(p: Pilot, client: string,
  more: Parameters<typeof decisionsOf>[0] = {}) {
  const d = decisionsOf({ client, ...more });
  const s = await seedClient(p, d);
  if (!s.ok) throw new Error(s.message);
  const e = await enterIntake(p, d, sessions(p, d));
  if (!e.ok) throw new Error(e.message);
  return d;
}

/** The host with the walk taken out, for proofs of the clock's jobs. */
export function jobsOnly(p: Pilot): ServiceHost {
  return { ...pilotHost(p), walk: async () => ({ ok: true,
    walk: { skipped: false, ran: [], stopped: [], waiting: [],
      boundReached: false } }) };
}

export type Calls = { day: string[]; post: string[]; trend: string[];
  rivals: string[] };

/** Readers that record what they were asked and answer as told. */
export function fakeJobs(answer: (what: string) => JobResult = () =>
  ({ ok: true }), posts: { post: string; platform: string;
  publishedAt: string }[] = []): { ports: JobPorts; calls: Calls } {
  const calls: Calls = { day: [], post: [], trend: [], rivals: [] };
  return { calls, ports: {
    platforms: async () => ["instagram", "tiktok"],
    readDay: async (c, p, day) => { calls.day.push(`${c} ${p} ${day}`);
      return answer("day"); },
    posts: async () => posts,
    readPost: async (c, post) => { calls.post.push(`${c} ${post}`);
      return answer("post"); },
    startTrendWatch: async (c, w) => { calls.trend.push(`${c} ${w}`);
      return answer("trend"); },
    refreshRivals: async (c, q) => { calls.rivals.push(`${c} ${q}`);
      return answer("rivals"); },
  } };
}

/** The items in the operator's inbox for a client. */
export async function operatorItems(p: Pilot, client = "demo-bakery") {
  const r = await p.ports.notify.list(client, { kind: "operator" });
  return r.ok ? r.items.length : -1;
}

/** A scripted model, slowed, that counts who is inside it: all in all,
 * for each client, and how many clients at once; and any task entered
 * a second time while it was still inside. */
export function tracker(ms = 40) {
  const w = { now: 0, peak: 0, by: new Map<string, number>(),
    peakBy: new Map<string, number>(), clientsPeak: 0,
    inside: new Set<string>(), twice: [] as string[], runs: 0 };
  const inner = scripted();
  const session = (t: import("@payroll/contract").MarketingTask) => ({
    run: async (r: Parameters<ReturnType<typeof inner>["run"]>[0]) => {
      if (w.inside.has(t.id)) w.twice.push(t.id);
      w.inside.add(t.id);
      w.runs += 1;
      w.now += 1;
      w.by.set(t.client, (w.by.get(t.client) ?? 0) + 1);
      w.peak = Math.max(w.peak, w.now);
      w.peakBy.set(t.client, Math.max(w.peakBy.get(t.client) ?? 0,
        w.by.get(t.client)!));
      w.clientsPeak = Math.max(w.clientsPeak,
        [...w.by.values()].filter((n) => n > 0).length);
      try {
        await new Promise((x) => setTimeout(x, ms));
        // the scripted documents are made for the first made-up client
        const own = { ...r, dispatch: (tool: string, input: unknown) =>
          r.dispatch(tool as never, JSON.parse(JSON.stringify(input ?? null)
            .replaceAll("demo-bakery", t.client))) };
        return await inner(t).run(own as typeof r);
      } finally {
        w.now -= 1;
        w.by.set(t.client, w.by.get(t.client)! - 1);
        w.inside.delete(t.id);
      }
    } });
  return { w, session };
}

/** What a client holds, for comparing one run with another. */
export async function held(p: Pilot, client: string) {
  const s = p.ports.store;
  const [docs, tasks, runs] = await Promise.all([
    s.list(client, "document"), s.list(client, "task"),
    s.list(client, "agent-run")]);
  return {
    documents: docs.ok ? docs.records.map((r) => `${
      r.record.envelope.artifact} v${r.record.envelope.version} ${
      r.record.envelope.status}`).sort() : [],
    approvals: docs.ok ? docs.records.filter((r) =>
      r.record.envelope.clientApproval !== undefined).length : -1,
    tasks: tasks.ok ? tasks.records.map((r) => `${r.record.id} ${
      r.record.state}`).sort() : [],
    runs: runs.ok ? runs.records.length : -1 };
}

/** Ticks until a tick runs nothing, at most `most` times. */
export async function tickUntilQuiet(s: { tick: () => Promise<{
  ran: number }> }, most = 15) {
  let n = 0;
  for (; n < most; n += 1) if ((await s.tick()).ran === 0) break;
  return n;
}
