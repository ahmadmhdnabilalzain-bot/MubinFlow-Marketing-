// The walk: the orchestrator again and again until every open step
// waits for a person or a bound is reached; then the decisions on
// file; then on. It never makes a decision of its own.
import { pilotPaidOrder } from "./enter-pay";
import type { MarketingStep } from "@payroll/engine/marketing";
import type { Decisions } from "./decisions";
import {
  enterDecisions, enterIntake, sessions, type SessionOf,
} from "./enter";
import type { Pilot } from "./host";
import { noteWalk } from "./ledger";
import { sendQuestions } from "./questions";
import { linkReal } from "./link-real";
import { seedClient } from "./seed";
import { describeActions, describeStep, heldLines, type Held }
  from "./waiting";

/** Where a drive ended. */
export type Stop = {
  state: "waiting" | "bound" | "stuck" | "refused";
  /** In plain words, one line each. */
  lines: string[];
  waiting: MarketingStep[];
};

export type DriveOptions = {
  /** Most walks in a row that change nothing; 3 if unset. */
  idleWalks?: number;
  /** Most rounds of walk and decisions; 60 if unset. */
  rounds?: number;
  /** Stop only at a step that waits for a person, never at a count:
   * no round limit, no idle limit and no limit on runs. A walk that
   * runs nothing still ends the drive. The counts above are kept as
   * options for when this is unset. */
  untilPerson?: boolean;
  /** Seconds to wait for a client another walk still holds; 75. */
  holdWaitSeconds?: number;
  log?: (line: string) => void;
};

/** Which runs of a walk went side by side: the most in one batch. */
function besideOf(ran: { batch?: number }[]): number {
  const n = new Map<number, number>();
  for (const r of ran) n.set(r.batch ?? 0, (n.get(r.batch ?? 0) ?? 0) + 1);
  return Math.max(0, ...n.values());
}

/** A short fingerprint of what the client holds, to see a walk move. */
async function pulse(p: Pilot, client: string): Promise<string> {
  const parts: string[] = [];
  for (const c of ["document", "task", "agent-run", "action", "piece",
    "media-job"] as const) {
    const l = await p.ports.store.list(client, c);
    parts.push(l.ok ? l.records.map((r) => `${(r.record as {
      id?: string }).id ?? ""}:${r.version}`).sort().join(",")
      : "unreadable");
  }
  return parts.join("|");
}

type Walked = { waiting: MarketingStep[]; bound: boolean;
  held?: Held[]; left?: MarketingStep[]; refused?: string };

async function walkOnce(p: Pilot, d: Decisions, owner: string,
  o: DriveOptions): Promise<Walked> {
  const orch = p.orchestrator(owner, {
    ...(o.untilPerson === true ? { maxRuns: Number.MAX_SAFE_INTEGER } : {}),
    ...(d.only ? { only: d.only } : {}) });
  const idle = o.untilPerson === true ? Infinity : o.idleWalks ?? 3;
  let still = 0;
  let last = await pulse(p, d.client);
  for (let skipped = 0; ;) {
    const w = await orch.runClient({ client: d.client, period: d.period });
    if (!w.ok) return { waiting: [], bound: false, refused: w.message };
    noteWalk(p.folder, { at: new Date().toISOString(),
      ran: w.walk.ran.length, beside: besideOf(w.walk.ran),
      stopped: w.walk.stopped.length,
      waiting: w.walk.waiting.map((s) => `${s.kind} ${s.artifact} v${
        s.version}`), boundReached: w.walk.boundReached,
      skipped: w.walk.skipped });
    if (w.walk.skipped) {
      // a walk that was cut off still holds the client until its
      // lease runs out (60 seconds unless set)
      if ((skipped += 1) > (o.holdWaitSeconds ?? 75)) {
        return { waiting: [], bound: false,
          refused: "another walk still holds this client" };
      }
      await new Promise((r) => setTimeout(r, 1000));
      continue;
    }
    const held = w.walk.held ?? [];
    const left = w.walk.left ?? [];
    if (w.walk.boundReached) return { waiting: w.walk.waiting,
      bound: true, held, left };
    const now = await pulse(p, d.client);
    still = now === last ? still + 1 : 0;
    last = now;
    if (w.walk.ran.length === 0 || still >= idle) {
      return { waiting: w.walk.waiting, bound: false, held, left };
    }
  }
}

/** Drives one client until it waits for a person with nothing on file
 * to answer, or a bound is reached. Safe to stop and start again. */
export async function drive(p: Pilot, d: Decisions,
  o: DriveOptions = {}): Promise<Stop> {
  const log = o.log ?? (() => undefined);
  const seeded = await seedClient(p, d);
  if (!seeded.ok) return refused(seeded.message);
  const real = await linkReal(p, d);
  if (!real.ok) return refused(real.message);
  for (const l of real.linked) log(`linked ${l} for real`);
  const sessionOf = sessions(p, d);
  const intake = await enterIntake(p, d, sessionOf);
  if (!intake.ok) return refused(`the intake did not go in: ${
    intake.message}`);
  await pilotPaidOrder(p, d, new Date().toISOString());
  const owner = `pilot-${d.client}`;
  let waiting: MarketingStep[] = [];
  let held: Held[] = [];
  let left: MarketingStep[] = [];
  const rounds = o.untilPerson === true ? Infinity : o.rounds ?? 60;
  for (let round = 0; round < rounds; round += 1) {
    const w = await walkOnce(p, d, owner, o);
    if (w.refused) return refused(w.refused);
    waiting = w.waiting;
    held = w.held ?? [];
    left = w.left ?? [];
    log(`walk ${round + 1}: ${waiting.length} waiting`);
    if (w.bound) return await stop(p, d, "bound", waiting, sessionOf,
      [...heldLines(held), ...leftLines(d, left),
        "The walk reached its bound before every open step was taken."]);
    const e = await enterDecisions(p, d, sessionOf, waiting);
    for (const x of e.entered) log(`entered ${x.id}: ${x.result}`);
    if (e.entered.length === 0) {
      const notes = [...heldLines(held), ...leftLines(d, left),
        ...e.pending.map((x) =>
          `The decision "${x.id}" on file cannot go in now: ${x.message}`)];
      return await stop(p, d, "waiting", waiting, sessionOf, notes);
    }
  }
  return await stop(p, d, "stuck", waiting, sessionOf,
    ["The rounds ran out while decisions kept going in."]);
}

/** What `only` left, said as left by the file. */
function leftLines(d: Decisions, left: readonly MarketingStep[]) {
  if (!d.only || left.length === 0) return [];
  const names = [...new Set(left.map((s) => `${s.artifact} v${
    s.version}`))];
  return [`Left by the file ("only"), no step taken on: ${
    names.join(", ")}.`];
}

/** What the client's choice of a tier came to, in plain words. */
async function choiceLines(p: Pilot, d: Decisions): Promise<string[]> {
  const l = await p.ports.store.list(d.client, "document", (x) =>
    x.envelope.artifact === "agency-recommendation"
    && x.envelope.clientApproval !== undefined);
  const proof = l.ok ? l.records.at(-1)?.record.envelope.clientApproval
    ?.proof : undefined;
  if (!proof) return [];
  const tier = /^Tier chosen: (\w+)\./.exec(proof)?.[1];
  if (tier === "none") {
    return ["The client chose to buy nothing: no budget was written, and "
      + "the strategy does not start."];
  }
  const b = await p.ports.store.get(d.client, "period-budget", d.period);
  return b.ok ? [`The client chose the ${tier} tier: the budget is AED ${
    b.record.budgets.contentCreating} for content and AED ${
    b.record.budgets.boostingAndOthers} for boosting.`] : [];
}

const refused = (m: string): Stop => ({ state: "refused", waiting: [],
  lines: [m] });

async function stop(p: Pilot, d: Decisions, state: Stop["state"],
  waiting: MarketingStep[], sessionOf: SessionOf, notes: string[]):
  Promise<Stop> {
  const lines: string[] = [];
  for (const s of waiting) lines.push(await describeStep(p, d, s));
  const owner = Object.keys(d.people).find((k) =>
    d.people[k]?.role === "client-owner");
  const s = owner ? sessionOf(owner) : undefined;
  if (s) lines.push(...await describeActions(p, d, s));
  lines.push(...await stuckTasks(p, d));
  if (lines.length === 0 && state === "waiting") {
    lines.push("Nothing is open: every step has been taken.");
  }
  const sent = await sendQuestions(p, d.client);
  const said = sent === null ? [] : [
    `The questions for the client are written to ${sent}.`];
  return { state, waiting,
    lines: [...lines, ...await choiceLines(p, d), ...said, ...notes] };
}

/** Tasks an agent could not finish: blocked, failed or waiting. */
async function stuckTasks(p: Pilot, d: Decisions): Promise<string[]> {
  const l = await p.ports.store.list(d.client, "task");
  if (!l.ok) return ["The tasks cannot be read."];
  // a step cut off in its run has a row, and a person who answers it
  const a = await p.ports.store.list(d.client, "alarm", (x) =>
    x.subject.startsWith("run ") && !x.closedAt);
  const rows = new Set(a.ok ? a.records.map((r) => r.record.subject) : []);
  return l.records.map((r) => r.record).filter((t) =>
    t.state === "blocked" || t.state === "failed"
    || t.state === "waiting-for-person").map((t) => `The ${t.agent}'s `
    + `task "${t.step} ${t.artifact} version ${t.version}" is ${t.state}`
    + `${t.blockedReason ? `: ${t.blockedReason}` : ""}. `
    + (rows.has(`run ${t.id}`)
      ? "It was cut off in its run and waits for the Account Manager's "
        + "answer to its held row."
      : "Nobody on file can answer it; read the agent's run on the page."));
}
