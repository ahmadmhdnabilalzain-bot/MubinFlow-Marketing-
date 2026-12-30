// The logo order as the order job's door (WebsiteOrderPorts): what an
// order's events say is the state (logo-order.ts); each automatic step
// is run by a maker the host gives (routes, adjust, revise, fix, kit,
// gates, approval, delivery) and recorded as one event. The makers
// are tools made over the real agents and files (tools/lib/logo-*.mjs);
// tests stand in. A maker's refusal holds the step and says why.
import { fileHandOver, openClientRecord } from "./client-memory";
import {
  feedbackTaken, logoState, setsMade, revisionsPending, CLIENT_STEPS,
  PAID_STEPS, MAX_ROUNDS, type LogoEvent,
} from "./logo-order";
import type { JobEnv, JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import type { JobPorts, JobResult } from "./types";
import { logoClientSteps } from "./logo-client";
import { logoWords } from "./logo-words";
import { clearMatter, fileMatter } from "./team-matter";
import { ordersOf } from "./website-order";

export interface LogoEvents {
  orders(client: string): Promise<string[]>;
  list(client: string, order: string): Promise<LogoEvent[]>;
  add(client: string, order: string, e: LogoEvent): Promise<void>;
}

export type Made = JobResult;
/** The makers: each does its work and answers ok or says why not. */
export interface LogoMakers {
  /** Writes the logo brief and has the account manager pass it. */
  brief(c: string, o: string): Promise<Made & { brief?: string;
    reviewer?: string }>;
  routes(c: string, o: string, set: number): Promise<Made>;
  /** `said`: the client's own words for this run, oldest first. */
  adjust(c: string, o: string, said?: string[]): Promise<Made>;
  revise(c: string, o: string, said?: string[]): Promise<Made>;
  fix(c: string, o: string, said?: string[]): Promise<Made>;
  kit(c: string, o: string): Promise<Made & { languages?: string[] }>;
  gates(c: string, o: string): Promise<Made>;
  approve(c: string, o: string): Promise<Made>;
  deliver(c: string, o: string): Promise<Made>;
  /** The words that answered a held row's alarm, taken to its talk. */
  release?(c: string, o: string,
    said: { matter: string; words: string; by: string;
      clock?: boolean }): Promise<void>;
  maySpend(c: string, o: string, step: string):
  Promise<{ ok: true } | { ok: false; reason: string }>;
}

export function logoOrderPorts(ev: LogoEvents, m: LogoMakers,
  now: () => string): NonNullable<JobPorts["logoOrders"]> {
  return {
    orders: (c) => ev.orders(c),
    // the makers come from plain tools: one may lack the brief's
    stuck: async (c, o) => typeof m.brief !== "function"
      && logoState(await ev.list(c, o), now()).step === "brief"
      ? "the logo makers of this host have no `brief` step: the order "
        + "waits and no design is made" : null,
    state: async (c, o) => {
      const list = await ev.list(c, o);
      const st = logoState(list, now());
      // a step asked for again is a new round, never the one done
      const n = madeBefore(st.step, list);
      return n > 0 ? { ...st, round: n + 1 } : st;
    },
    maySpend: (c, o, step) => m.maySpend(c, o, step),
    release: async (c, o, said) => { await m.release?.(c, o, said); },
    async run(c, o, step, at) {
      const list = await ev.list(c, o);
      const r = await work(m, step, c, o, list);
      if (!r.ok) return r;
      for (const e of eventsAfter(step, list, at, r)) await ev.add(c, o, e);
      return { ok: true };
    },
  };
}

const LEAVES: Record<string, LogoEvent["kind"]> = { adjust: "adjusted",
  revise: "revision-made", fix: "fixed", kit: "kit",
  "kit-gates": "kit-gates", approval: "approved" };

/** The words the client wrote that no run has answered yet. */
function said(list: LogoEvent[], of: "feedback" | "taste" | "fact") {
  // counted by the asks read, one with no words among them
  if (of === "feedback") {
    return list.flatMap((e) => e.kind === "feedback" ? [e] : [])
      .slice(feedbackTaken(list)).flatMap((e) => !e.text ? []
        : [e.concept ? `${e.concept}: ${e.text}` : e.text]);
  }
  const done = of === "taste" ? "revision-made" : "fixed";
  return list.flatMap((e) => e.kind === "revision-asked"
    && e.matter === of ? [e] : [])
    .slice(list.filter((e) => e.kind === done).length)
    .flatMap((e) => !e.text ? [] : [e.piece ? `${e.piece}: ${e.text}`
      : e.text]);
}

type Extra = { languages?: string[]; brief?: string; reviewer?: string };

// an answered fact opens a new round of the routes: a run that stopped
// to ask is not a run that failed
const madeBefore = (step: string, list: LogoEvent[]) =>
  list.filter((e) => e.kind === LEAVES[step]
    || ((step === "routes" || step === "brief")
      && e.kind === "facts-given")).length;

function work(m: LogoMakers, step: string, c: string, o: string,
  list: LogoEvent[]): Promise<Made & Extra> {
  switch (step) {
    case "brief": return m.brief(c, o);
    case "routes":
    case "routes-more": return m.routes(c, o, setsMade(list) + 1);
    case "adjust": return m.adjust(c, o, said(list, "feedback"));
    case "revise": return m.revise(c, o, said(list, "taste"));
    case "fix": return m.fix(c, o, said(list, "fact"));
    case "kit": return m.kit(c, o);
    case "kit-gates": return m.gates(c, o);
    case "approval": return m.approve(c, o);
    case "delivery": return m.deliver(c, o);
    default: return Promise.resolve({ ok: false, code: "failed",
      message: `the logo order has no automatic step ${step}` });
  }
}

function eventsAfter(step: string, list: LogoEvent[], at: string,
  r: Extra): LogoEvent[] {
  switch (step) {
    case "brief": return [{ kind: "brief-written", text: r.brief!,
      by: r.reviewer!, at }];
    case "routes":
    case "routes-more": return [{ kind: "routes", set: setsMade(list) + 1,
      routes: 5, at }];
    case "adjust": return [{ kind: "adjusted", at,
      through: list.filter((e) => e.kind === "feedback").length }];
    // one run makes every change asked so far, so each ask is closed
    case "revise": return Array.from({ length: Math.max(1,
      revisionsPending(list, "taste")) }, () => ({
      kind: "revision-made" as const, at }));
    case "fix": return Array.from({ length: Math.max(1,
      revisionsPending(list, "fact")) }, () => ({
      kind: "fixed" as const, at }));
    case "kit": return [{ kind: "kit", languages: r.languages
      ?? ["en", "ar"], at }];
    case "kit-gates": return [{ kind: "kit-gates", at }];
    case "approval": return [{ kind: "approved", at }];
    case "delivery": return [{ kind: "delivered", at }];
    default: return [];
  }
}

/** Takes each logo order of a client forward as far as it goes: the
 * client's own steps first (silence may approve), then the machine,
 * then what the machine made is mailed and the delivery told. */
export async function logoJobs(e: JobEnv, row: JobRow, client: string,
  at: string, zone: string): Promise<JobRan[]> {
  const c = e.ports.logoClient;
  if (c) await logoClientSteps(e, c.events, client, at);
  const held: JobRan[] = [];
  const p = e.ports.logoOrders;
  const open = p && await canTake(e, p, client, at, held);
  const out = await ordersOf(e, row,
    p ? { record: "logo-order",
      ports: { ...p, orders: async () => open! },
      isClient: (s) => (CLIENT_STEPS as readonly string[]).includes(s),
      paid: PAID_STEPS, words: logoWords } : null, client, at, zone);
  if (c) await logoClientSteps(e, c.events, client, at);
  await logoMemory(e, client, at);
  return [...held, ...out];
}

/** The orders a step can be taken for. One this host cannot take goes to
 * the team by name, and is not tried: retries would not mend it. */
async function canTake(e: JobEnv, p: NonNullable<JobPorts["logoOrders"]>,
  client: string, at: string, held: JobRan[]): Promise<string[]> {
  const out: string[] = [];
  for (const o of await p.orders(client)) {
    const why = await p.stuck?.(client, o);
    const key = `logo-brief/${client}/${o}`;
    if (!why) { await clearMatter(e, key); out.push(o); continue; }
    await fileMatter(e, key, {
      seat: "operations-manager", client, order: o, kind: "logo-brief-maker",
      at, reasons: [why] });
    held.push({ job: `logo-order:${o}`, slot: "brief", state: "held", why });
  }
  return out;
}

/** Client memory: each logo order has the client's record, and a
 * delivered one is filed in it (once; a filed piece is left as it is). */
async function logoMemory(e: JobEnv, client: string, at: string) {
  const p = e.ports.logoOrders;
  if (!p) return;
  for (const o of await p.orders(client)) {
    await openClientRecord(e.records, client);
    if (!(await p.state(client, o)).done) continue;
    await fileHandOver(e.records, client, [{ id: `${o}/logo`,
      date: at.slice(0, 10), channel: "logo", format: "logo-kit",
      idea: `the logo identity of order ${o}`, hook: "the logo kit" }]);
  }
}

export { MAX_ROUNDS };
