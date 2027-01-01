// Nothing is tried for ever in silence. A walk with no scope stored
// places no run; a client whose records cannot be read, a unit out of
// tries and a clock step that keeps failing
// are alerted to our team once, with the reason; and a client who waits
// for the work reads that we are on it, never that it goes on.
import {
  rowSeat, TEAM_QUEUE, type MarketingAgentId,
} from "@payroll/contract";
import { marketingPeriodAt } from "@payroll/marketing/marketing";
import {
  clearMatter, delayed, delayMatter, delayPassed, fileMatter,
  queueClientMessage,
} from "@payroll/marketing-worker-service";
import type { Unit } from "@payroll/marketing-queue";
import type { ProdHost } from "./build";
import { agentOfUnit } from "./config";
import { CLOSES, GIVEN_UP } from "./day-reads";
import { storedRowName } from "./work-names";
import { pgRecords } from "./kv";
import { serviceHost } from "./service-host";

/** Tries, and time, before a wait with no scope is called stuck: a
 * client in the middle of the set-up is given both. */
export const STUCK_TRIES = 3;
export const STUCK_AFTER_MS = 30 * 60_000;
const STEP_TRIES = 3;

/** One alert for each `id`, for our own team and the agent it is for;
 * true where it was raised now. */
export async function tellTeam(h: ProdHost, agent: MarketingAgentId,
  id: string, client: string | null, subject: string,
  message: string): Promise<boolean> {
  if (await h.alerts.book.get(id)) return false;
  await h.alerts.book.put({ id, rule: "work-stopped", severity: "critical",
    agent, client, subject, message, raisedAt: h.time.iso(), sends: {} });
  return true;
}

/** Work for an agent to do: the team's alert, and its open row. */
export async function tellWork(h: ProdHost, agent: MarketingAgentId,
  id: string, client: string | null, subject: string, message: string,
  key = subject.replaceAll(" ", "-")): Promise<void> {
  // the alert is raised once; the row stands while the fault does, so an
  // alert told before there were rows gets its row at the next telling
  await tellTeam(h, agent, id, client, subject, message);
  await toAgent(h, key, client ?? "host", agent, message);
}

const jobEnv = (h: ProdHost) => ({ host: serviceHost(h),
  records: pgRecords(h.db, h.time.iso) }) as never;

/** Work of ours that stopped: the client's line is chosen where every
 * delay line is. */
async function tellClient(h: ProdHost, client: string, job: string,
  key: string) {
  await delayed(jobEnv(h), client, {
    matter: delayMatter(job, ""), at: h.time.iso(),
    team: true, key });
}

type Tries = { n: number; since: number };

const dayOf = (h: ProdHost) => new Date(h.time.ms() + 4 * 3_600_000)
  .toISOString().slice(0, 10);

async function count(h: ProdHost, area: string, key: string) {
  const r = pgRecords(h.db, h.time.iso);
  const was = await r.get<Tries>(area, key);
  const now = { n: (was?.n ?? 0) + 1,
    since: was?.n ? was.since : h.time.ms() };
  await r.put(area, key, now);
  return now;
}

/** Someone waits for work: a budget whose period has begun, or a paid
 * order. A period the client set for later is not waited for yet. */
async function expectsWork(h: ProdHost, client: string) {
  const today = dayOf(h);
  // an order that has ended is waited for by nobody
  if (!await marketingPeriodAt(h.ports.store, client, today)) return false;
  const b = await h.ports.store.list(client, "period-budget",
    (x) => x.period.slice(0, 10) <= today);
  const o = await h.ports.store.list(client, "signup-order",
    (x) => x.state === "paid");
  return (b.ok && b.records.length > 0) || (o.ok && o.records.length > 0);
}

/** Tried and waited long enough, and someone waits for the work. */
const overdue = async (h: ProdHost, client: string, t: Tries) =>
  t.n >= STUCK_TRIES && h.time.ms() - t.since >= STUCK_AFTER_MS
  && await expectsWork(h, client);

/** A walk has run to its end: a stop the client was told of is over. */
export async function walkEnded(h: ProdHost, client: string) {
  // a walk ran, so the launch lock holds it no more
  await clearMatter(jobEnv(h), `${client}/launch-lock`);
  for (const job of ["stopped-scope", "stopped-read"]) {
    await delayPassed(jobEnv(h), client, delayMatter(job, ""),
      h.time.iso());
  }
}

/** Why a walk must not place a run: no scope is stored for the period,
 * so every run would fail. Null when it may walk. */
export async function walkBlocked(h: ProdHost, client: string,
  period: string): Promise<string | null> {
  if ((await h.ports.store.get(client, "scope", period)).ok) {
    // the block is lifted; nothing has run yet, so nothing is said
    await pgRecords(h.db, h.time.iso).put("stuck-walk", client, { n: 0 });
    await over(h, "no-scope", client);
    return null;
  }
  const why = `no scope stored for ${client} ${period}: the walk waits`;
  const t = await count(h, "stuck-walk", client);
  if (await overdue(h, client, t)) {
    // one for each time it goes missing, not one for ever
    await tellWork(h, "client-onboarding",
      `work-stopped:no-scope:${client}:${t.since}`, client, "no scope",
      `No work runs for ${client}: no scope is stored for ${period} `
      + `after ${t.n} tries. The set-up of this client needs a look.`);
    await tellClient(h, client, "stopped-scope",
      `stopped/no-scope/${t.since}`);
  }
  return why;
}

/** The launch lock (4cg) holds a paid client's walk: never in silence,
 * the client is told once and the Operations Manager has the matter. */
export async function lockedOut(h: ProdHost, client: string) {
  const paid = await h.ports.store.list(client, "signup-payment",
    (x) => x.kind === "paid");
  if (!paid.ok || paid.records.length === 0) return;
  await fileMatter({ records: pgRecords(h.db, h.time.iso) } as never,
    `${client}/launch-lock`, { seat: "operations-manager",
      client, kind: "launch-lock",
      at: h.time.iso(), reasons: ["a paid order waits: client work is "
        + "locked until the owner opens it (4cg)"] });
  await tellClient(h, client, "stopped-lock", `lock/${client}`);
}

/** The kinds of work a client sits waiting for. */
const WAITED_FOR = ["profile-study", "website-order-start"];

/** The records without which a client's work cannot be read. */
const NEEDED = ["switch", "settings", "profile", "content-choice"] as const;

/** The service could not read a client's work (`why`), so it is never
 * walked: told once for each time it happens; null: it is read again. */
export async function readBlocked(h: ProdHost, client: string,
  why: string | null): Promise<void> {
  const r = pgRecords(h.db, h.time.iso);
  if (why === null) {
    if ((await r.get<Tries>("stuck-read", client))?.n) {
      await r.put("stuck-read", client, { n: 0 });
      await over(h, "unreadable", client);
    }
    return;
  }
  const t = await count(h, "stuck-read", client);
  if (!await overdue(h, client, t)) return;
  const gone: string[] = [];
  for (const c of NEEDED) {
    if (!(await h.ports.store.get(client, c, client)).ok) gone.push(c);
  }
  await tellWork(h, "operations-manager",
    `work-stopped:unreadable:${client}:${t.since}`, client, "unreadable",
    `No work runs for ${client}: its records cannot be read `
    + `(${gone.length ? `missing: ${gone.join(", ")}` : why}) after ${t.n} `
    + "tries. The set-up of this client needs a look.");
  // one who never set up and was never opened is not kept waiting by us:
  // the set-up is theirs, and the alert above is the team's
  if (gone.includes("switch") && gone.includes("profile")) return;
  await tellClient(h, client, "stopped-read",
    `stopped/unreadable/${t.since}`);
}

/** The row on the team's queue for the agent a stopped step or kind of
 * unit declares; `client` is "host" where it is no one client's. */
async function toAgent(h: ProdHost, key: string, client: string,
  seat: string | undefined, why: string): Promise<void> {
  const records = pgRecords(h.db, h.time.iso);
  const at = `${client}/stopped/${key}`;
  // the days a platform was given up on stay written on its row
  const had = await records.get<{ status: string; reasons: string[] }>(
    TEAM_QUEUE, at);
  // a person who closed the row has seen its lost days
  const given = had?.status === "open" ? had.reasons.filter((r) =>
    r === CLOSES || r.endsWith(GIVEN_UP)) : [];
  await fileMatter({ records } as never, at, { client, kind: "triage",
    at: h.time.iso(), seat: rowSeat(seat, `the stopped ${key}`),
    reasons: [why, ...given.slice(-30)] });
}

/** It ran again: its agent's row is over. */
const over = (h: ProdHost, key: string, client: string) =>
  clearMatter({ records: pgRecords(h.db, h.time.iso) } as never,
    `${client}/stopped/${key}`);

type Work = Pick<Unit, "client" | "kind">
  & { payload?: unknown; id?: string };

/** A unit whose end is written: its "cannot be written" row is over.
 * One that did its work also clears the work's row; a unit that did
 * nothing leaves an open row open. */
export const unitRan = (h: ProdHost) =>
  (kind: string, client: string, how: string, u: Unit) => {
    if (!["done", "not-done", "failed"].includes(how)) return;
    return (async () => {
      await over(h, `unwritten-${u.id}`, client);
      if (how === "done" && !await lostDay(h, client, storedRowName(u))) {
        await over(h, storedRowName(u), client);
      }
    })().catch((e) =>
      console.error(`the row of ${kind} was not cleared: ${String(e)}`));
  };

/** A row that carries a lost day is a person's to close. */
async function lostDay(h: ProdHost, client: string, name: string) {
  const row = await pgRecords(h.db, h.time.iso).get<{ reasons: string[] }>(
    TEAM_QUEUE, `${client}/stopped/${name}`);
  return !!row?.reasons.includes(CLOSES);
}

/** Said on the row where the work may end without a unit that says so. */
const CLOSED_BY: Record<string, string> = {
  "finish-act": ". This closes when the same timeline is finished for the "
    + "same placements; a person closes it where a changed timeline took "
    + "its place.",
  "website-order-start": ". This closes when a later try starts the order "
    + "or the clock takes a website order forward; for any other order a "
    + "person closes it once it has started, as nothing here can tell.",
  "post-read": ". This closes when the reading is had; a person closes it "
    + "where the platform will never give it.",
  "payment-callback": ". This closes when the call-back is applied; a "
    + "person closes it where the provider settled the payment otherwise.",
};

const seatOf = (h: ProdHost, u: Work) => rowSeat(agentOfUnit(u,
  h.config?.kinds) ?? "account-manager", `the unit of kind ${u.kind}`);

/** A unit that is out of tries: told once a day for each client, kind
 * and reason (ids and dates left out of the reason's name). */
export const unitStopped = (h: ProdHost) =>
  async (u: Work, cause: string) => {
    const reason = cause.replace(/[0-9a-f]*\d[0-9a-f-]*/g, "")
      .replace(/\s+/g, " ");
    const client = u.client === "host" ? null : u.client;
    const day = dayOf(h);
    const agent = seatOf(h, u);
    await tellTeam(h, agent,
      `work-stopped:${u.kind}:${u.client}:${day}:${reason}`, client, u.kind,
      `Work of the kind ${u.kind} for ${u.client} stopped after its last `
      + `try: ${cause}`);
    await toAgent(h, storedRowName(u), u.client, agent,
      `Work of the kind ${u.kind} stopped after its last try: ${cause}`
      + (CLOSED_BY[u.kind] ?? ""));
    if (client && (WAITED_FOR.includes(u.kind) || /no scope/.test(cause))) {
      await tellClient(h, client, `stopped-unit-${u.kind}-${day}`,
        `stopped/${u.kind}/${day}`);
    }
  };

/** Work that ran and cannot be written down: one row for our team, a
 * unit; it is not run again and the client is told nothing. */
export const unitStuck = (h: ProdHost) =>
  async (u: Work & { id: string }, cause: string) => {
    const agent = seatOf(h, u);
    await tellWork(h, agent, `work-unwritten:${u.id}`,
      u.client === "host" ? null : u.client, u.kind,
      `Work of the kind ${u.kind} for ${u.client} has run and its end `
      + "cannot be written. It is not run again; the write is tried every "
      + `hour. ${cause}`, `unwritten-${u.id}`);
  };

/** What a clock step came to: the third failure in a row is alerted. */
export async function stepRan(h: ProdHost, step: string, error?: string,
  agent?: string) {
  if (error === undefined) {
    await pgRecords(h.db, h.time.iso).put("step-fails", step, { n: 0 });
    await over(h, step, "host");
    return;
  }
  const t = await count(h, "step-fails", step);
  if (t.n >= STEP_TRIES) {
    const who = rowSeat(agent, `the clock step ${step}`);
    await tellTeam(h, who, `work-stopped:step:${step}:${t.since}`, null,
      step, `The clock step ${step} failed ${STEP_TRIES} times in a row: `
      + error);
    await toAgent(h, step, "host", who,
      `The clock step ${step} keeps failing: ${error}`);
  }
}

/** The set-up is no longer missing or lost: its row is over. */
export const setupDone = (h: ProdHost, client: string) =>
  over(h, "set-up", client);

/** A half of the app host started: the row of its stop is over. */
export const halfStarted = (h: ProdHost, name: string) =>
  over(h, `${name}-stopped`, "host");
