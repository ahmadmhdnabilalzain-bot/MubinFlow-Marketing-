// What the thirty-client load test shares: a sped-up clock, a stand-in
// model with a drawn duration, the people's answers, and the counters.
// No paid call is made anywhere: the model is a function that waits and
// then submits the scripted documents of the pilot.
import { createHash } from "node:crypto";
import { AsyncLocalStorage } from "node:async_hooks";
import type { SqlRunner } from "../../host-pg/src";
import { S } from "../../host-pg/src/stmts";
import { marketingPeriodOf, type MarketingTask } from "@payroll/contract";
import { marketingScreenOf } from "@payroll/engine/marketing";
import { marketingDemoCapabilities, marketingFixture }
  from "@payroll/marketing/marketing";
import { scripted } from "../../pilot/tests/kit";
import type { ProdHost } from "../../host-prod/src";
import type { ServicePorts } from "../src/types";
import { readWork } from "../src/work";
import { completeList } from "../../signup/tests/list-kit";

/** A seeded generator, so a run can be made again exactly. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seconds of one run: drawn between 20 and 90, the middle likelier
 * (the mean of two draws), as the brief's "realistic spread". */
export const drawSeconds = (r: () => number) =>
  20 + 70 * ((r() + r()) / 2);

/** The virtual clock: `speed` virtual milliseconds pass for each real
 * one. Everything the host reads as time reads this. */
export function speedClock(start: number, speed: number) {
  const real0 = Date.now();
  const ms = () => start + (Date.now() - real0) * speed;
  return { ms, speed, sleepVirtual: (v: number) =>
    new Promise<void>((f) => setTimeout(f, v / speed)) };
}

export type Counters = {
  /** Model runs: start and end in virtual ms, by task. */
  runs: { client: string; artifact: string; step: string; at: number;
    end: number; sec: number }[];
  inside: number; peak: number;
  /** The most that were inside the stand-in model at one moment. */
  twice: string[];
};

const storage = new AsyncLocalStorage<MarketingTask>();
/** Set while the harness plays a person (the answers it polls for). */
const people = new AsyncLocalStorage<true>();

/** Wraps the host's `agent-run` handler so the session knows its task. */
export function knowTask(h: ProdHost) {
  const inner = h.queue.handlers["agent-run"]!;
  h.queue.handlers["agent-run"] = { plan: inner.plan.bind(inner),
    run: (u, ctx) => storage.run((u.payload as { task: MarketingTask })
      .task, () => inner.run(u, ctx)) };
}

type Dispatcher = { dispatch: (t: string, i: unknown) =>
  Promise<{ text: string }> };

/** The stand-in model: waits a drawn time, then makes the scripted calls
 * of the pilot with the fixed small output that passes its schema. */
export function standIn(clock: ReturnType<typeof speedClock>,
  draw: () => number, c: Counters, seen = new Set<string>()) {
  const inner = scripted();
  return { run: async (r: Dispatcher & Record<string, unknown>) => {
    const t = storage.getStore()!;
    if (seen.has(t.id)) c.twice.push(t.id);
    seen.add(t.id);
    const sec = draw();
    const at = clock.ms();
    c.inside += 1; c.peak = Math.max(c.peak, c.inside);
    try {
      await clock.sleepVirtual(sec * 1000);
      const own = { ...r, dispatch: async (tool: string, input: unknown) => {
        const out = await r.dispatch(tool, withNotRead(withBudget(JSON.parse(
          JSON.stringify(input ?? null).replaceAll("demo-bakery", t.client)))));
        if (!/"ok":\s*true/.test(out.text)) refusals.push(
          `${t.artifact} ${tool}: ${out.text.slice(0, 900)}`);
        return out;
      } };
      return await inner(t).run(own as never);
    } finally {
      c.inside -= 1; seen.delete(t.id);
      c.runs.push({ client: t.client, artifact: t.artifact, step: t.step,
        at, end: clock.ms(), sec });
    }
  } };
}

/** What a model does when a dossier is refused for want of a source
 * that reads the linked platform: it writes "figures not read" for the
 * platform and keeps the open item that brings the strategist back. */
const NOT_READ = "figures not read: no source connected";
const ITEM = "read the leaders' figures when a source is connected";
function withNotRead(input: unknown) {
  const d = (input as { document?: { envelope?: { artifact?: string;
    openItems?: unknown[] }; body?: { competitors?: { leaders?:
    Record<string, unknown> } } } })?.document;
  const L = d?.body?.competitors?.leaders;
  if (d?.envelope?.artifact !== "research-dossier" || !L) return input;
  L["notRead"] = [{ platform: "instagram", line: NOT_READ }];
  (d.envelope.openItems ??= []).push({ item: ITEM,
    owner: "marketing-strategist" });
  return input;
}

/** The client's media budget, which a person gives at set-up: put in
 * the brief the stand-in submits, so the budget step can open. */
function withBudget(input: unknown) {
  const b = (input as { document?: { body?: { budget?:
    Record<string, unknown>; questionsForClient?: { questions?:
    { field: string }[] } } } })?.document?.body;
  if (b?.budget) {
    b.budget["mediaMonthly"] = "500.00";
    if (b.questionsForClient) b.questionsForClient.questions =
      (b.questionsForClient.questions ?? []).filter((q) =>
        q.field !== "budget.mediaMonthly");
  }
  return input;
}

/** A statement's name in the store's table, else its first words. */
const names = new Map(Object.values(S).map((x) => [x.sql, x.name]));
const nameOf = (text: string) => names.get(text.replace(/\s+/g, " ")
  .trim()) ?? text.trim().split(/\s+/).slice(0, 4).join(" ")
  .toLowerCase().slice(0, 40);

/** Counts a query by the first frames of the code that sent it. */
function callers(into: Map<string, number>, name: string) {
  Error.stackTraceLimit = 40;
  const f = (new Error().stack ?? "").split("\n").slice(2)
    .map((l) => /packages\/([^:)]+:\d+)/.exec(l)?.[1] ?? "")
    .filter((x) => x && !/host-pg\/src\/(store|scope|sql|runner)/.test(x)
      && !/ports\/common/.test(x)
      && !/load-kit/.test(x)).slice(0, 4).join(" < ");
  into.set(`${name} @ ${f}`, (into.get(`${name} @ ${f}`) ?? 0) + 1);
}

/** The database, timed: each query's real time, and how many were in
 * flight together. */
export function timed(db: SqlRunner) {
  const m = { callers: new Map<string, number>(), n: 0, people: 0,
    ms: [] as number[], inflight: 0, peak: 0,
    byKind: new Map<string, { n: number; ms: number; max: number }>() };
  const note = (text: string, ms: number, p?: unknown[]) => {
    const n = nameOf(text);
    const k = /^rec(Get|List|Range)$/.test(n) ? `${n}:${String(p?.[1])}` : n;
    const x = m.byKind.get(k) ?? { n: 0, ms: 0, max: 0 };
    x.n += 1; x.ms += ms; x.max = Math.max(x.max, ms);
    m.byKind.set(k, x);
  };
  const wrap = async <T>(text: string, f: () => Promise<T>,
    p?: unknown[]) => {
    const mine = people.getStore() === true;
    if (mine) m.people += 1;
    else if (process.env.LOAD_STACKS) callers(m.callers, nameOf(text));
    m.inflight += 1; m.peak = Math.max(m.peak, m.inflight);
    const t = performance.now();
    try { return await f(); } finally {
      const d = performance.now() - t;
      m.inflight -= 1; m.ms.push(d);
      if (!mine) { m.n += 1; note(text, d, p); }
    }
  };
  const out: SqlRunner = { ...db,
    query: (t, p) => wrap(t, () => db.query(t, p), p),
    exec: (s) => wrap(s, () => db.exec(s)),
    transaction: (fn) => wrap("transaction", () => db.transaction(
      (tx) => fn({ query: (t, p) => wrap(t, () => tx.query(t, p), p),
        exec: (s) => wrap(s, () => tx.exec(s)) }))) };
  return { db: out, m };
}

export const pct = (xs: number[], p: number) => {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(p * s.length))]!;
};

export const refusals: string[] = [];

/** What a person at a client would do next, done at once: the client
 * approves, the access list is released, the plan is approved. The
 * count of answers made. */
export const answerPeople = (...a: Parameters<typeof answering>) =>
  people.run(true, () => answering(...a));

async function answering(h: ProdHost, svc: {
  queue: Record<string, (i: unknown) => Promise<{ ok: boolean;
    code?: unknown }>>;
  plan: { approve(i: unknown): Promise<{ ok: boolean; code?: unknown }>;
    settle(b: unknown, i: unknown): Promise<{ ok: boolean }> };
}, client: string, period: string, session: string): Promise<number> {
  const ports = h.ports as unknown as ServicePorts;
  const r = await readWork(ports, client, period);
  if (!r.ok) return 0;
  let n = 0;
  for (const s of r.work.waiting) {
    if (s.screen === "plan") {
      if (r.work.agent.length > 0 || await busy(h, client)) continue;
      n += await plan(h, svc, client, period,
      session); continue; }
    const call = s.kind === "release" ? svc.queue["releaseDocument"]
      : s.kind === "client-approve" ? svc.queue["approveDocument"]
        : undefined;
    if (!call) continue;
    const a = await call({ session, client, artifact: s.artifact,
      version: s.version, ...(s.artifact === "agency-recommendation"
        ? { tier: "standard" } : {}),
      ...(s.period ? { period: s.period } : {}),
      ...(s.key ? { key: s.key } : {}) });
    if (a.ok) n += 1;
    else refusals.push(`${s.artifact} ${s.kind}: ${JSON.stringify(a)
      .slice(0, 160)}`);
  }
  return n;
}

/** One uuid for each client's plan, so a second answer is the same
 * act, as the pilot's decision id makes it. */
function stableId(client: string) {
  const h = createHash("sha256").update(`load:${client}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${
    h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** The plan is approved once, over every plan document: a client with
 * work still queued or running is not asked yet (the pilot asks only
 * when the walk has ended). */
async function busy(h: ProdHost, client: string) {
  const r = await h.db.query("select count(*) as n from queue_units where "
    + "client = $1 and kind = 'agent-run' and state in ('queued','running')",
  [client]);
  return Number(r.rows[0]?.n ?? 0) > 0;
}

async function plan(h: ProdHost, svc: Parameters<typeof answerPeople>[1],
  client: string, period: string, session: string) {
  const l = await h.ports.store.list(client, "document");
  if (!l.ok) return 0;
  const best = new Map<string, number>();
  for (const x of l.records) {
    const e = x.record.envelope;
    if (marketingScreenOf(e.artifact as never) !== "plan") continue;
    if (e.status !== "signed-off" && e.status !== "released") continue;
    best.set(e.artifact, Math.max(best.get(e.artifact) ?? 0, e.version));
  }
  if (best.size === 0) { refusals.push("plan: no plan documents"); return 0; }
  const card = await h.ports.payments.saveCard(client,
    { providerRef: "pm_demo_a1" });
  if (!card.ok) {
    refusals.push(`card ${JSON.stringify(card).slice(0, 120)}`);
    return 0;
  }
  const a = await svc.plan.approve({ session, client,
    id: stableId(client), period, cardRef: card.cardRef,
  documents: [...best].map(([artifact, version]) => ({ artifact,
    version })) });
  if (!a.ok) refusals.push(`plan ${JSON.stringify(a).slice(0, 200)}`);
  if (a.ok) await svc.plan.settle(h.pg.capabilities.billing,
    { client, period });
  return a.ok ? 1 : 0;
}

export const T0 = Date.UTC(2026, 11, 7, 6);
export const OP = { userId: "u-op", name: "Op", role: "operator" };
export const OWNER = { userId: "u-owner", name: "Owner", role: "client-owner" };
const own = (c: string, name: string, extra: object = {}) =>
  ({ ...marketingFixture(name), client: c, ...extra });

/** The step a real client takes after sign-up: links a publishing
 * account (here the demo Instagram) and so gives the platform's
 * capability rows. Without it no platform carries content, the content
 * service is out of scope and no calendar is ever made. */
async function linkPlatform(h: ProdHost, c: string) {
  for (const row of marketingDemoCapabilities({})
    .filter((x) => x.platform === "instagram")) {
    const w = await h.ports.store.create(c, "capability", row);
    if (!w.ok) throw new Error(`${c} capability: ${w.message}`);
  }
  const w = await h.ports.store.create(c, "connection", { client: c,
    platform: "instagram", wayIn: "operator-app", state: "linked",
    secretRef: "secret:demo:instagram-0001", accountLabelData: "demo",
    consents: [], updatedAt: new Date(T0).toISOString() } as never);
  if (!w.ok) throw new Error(`${c} connection: ${w.message}`);
}

export async function setUp(h: ProdHost, c: string) {
  const rec = own(c, "period-budget") as unknown as { period: string };
  for (const [col, r] of [["period-budget", rec],
    ["content-choice", own(c, "content-choice")],
    ["scope", own(c, "scope", { period: rec.period })],
    ["settings", own(c, "client-settings")],
    ["profile", own(c, "client-profile")]] as const) {
    const w = await h.ports.store.create(c, col, r as never);
    if (!w.ok) throw new Error(`${c} ${col}: ${w.message}`);
  }
  // the client pays for the period first: nothing runs unpaid
  const p = marketingPeriodOf(rec.period)!;
  const paid = await h.ports.store.create(c, "signup-order", { id: `${c}-o1`,
    client: c, period: p, tier: "standard", lines: [{ kind: "service",
      description: "The period", quantity: 1, unitFils: 100,
      netFils: 100 }], netFils: 100, grossFils: 100, creditFils: 0,
    state: "paid", paidAt: "2026-12-01T00:00:00.000Z", notices: [],
    createdAt: "2026-12-01T00:00:00.000Z" } as never);
  if (!paid.ok) throw new Error(`${c} order: ${paid.message}`);
  // the client has answered every line a plan approval asks (5dp)
  for (const service of ["organic-social", "paid-social"]) {
    await completeList(h.ports.store, c, `${c}-o1`, service);
  }
  await linkPlatform(h, c);
  const o: any = await h.openClient(c, OWNER);
  if (!o.ok) throw new Error(`${c}: ${o.message}`);
  return rec.period;
}
