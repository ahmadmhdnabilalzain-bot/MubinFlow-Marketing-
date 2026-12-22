// Nothing is tried for ever in silence. A walk with no scope stored
// places no run; a unit out of tries and a clock step that keeps failing
// are alerted to our team once, with the reason; and a client who waits
// for the work reads that we are on it, never that it goes on.
import { marketingClientLine } from "@payroll/contract";
import { queueClientMessage } from "@payroll/marketing-worker-service";
import type { Unit } from "@payroll/marketing-queue";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { serviceHost } from "./service-host";

/** Tries, and time, before a wait with no scope is called stuck: a
 * client in the middle of the set-up is given both. */
export const STUCK_TRIES = 3;
export const STUCK_AFTER_MS = 30 * 60_000;
const STEP_TRIES = 3;

/** One alert for each `id`, for our own team. */
async function tellTeam(h: ProdHost, id: string, client: string | null,
  subject: string, message: string): Promise<void> {
  if (await h.alerts.book.get(id)) return;
  await h.alerts.book.put({ id, rule: "work-stopped", severity: "critical",
    client, subject, message, raisedAt: h.time.iso(), sends: {} });
}

/** One message for each `key`, in the client's own message store. */
async function tellClient(h: ProdHost, client: string, key: string) {
  const line = marketingClientLine("order.looking-into-it");
  await queueClientMessage({ host: serviceHost(h),
    records: pgRecords(h.db, h.time.iso) },
  { client, key, kind: "delay", at: h.time.iso(), ...line });
}

type Tries = { n: number; since: number };

async function count(h: ProdHost, area: string, key: string) {
  const r = pgRecords(h.db, h.time.iso);
  const was = await r.get<Tries>(area, key);
  const now = { n: (was?.n ?? 0) + 1,
    since: was?.n ? was.since : h.time.ms() };
  await r.put(area, key, now);
  return now;
}

/** Someone waits for work: a budget is stated or an order is paid. */
async function expectsWork(h: ProdHost, client: string) {
  const b = await h.ports.store.list(client, "period-budget");
  const o = await h.ports.store.list(client, "signup-order",
    (x) => x.state === "paid");
  return (b.ok && b.records.length > 0) || (o.ok && o.records.length > 0);
}

/** Why a walk must not place a run: no scope is stored for the period,
 * so every run would fail. Null when it may walk. */
export async function walkBlocked(h: ProdHost, client: string,
  period: string): Promise<string | null> {
  if ((await h.ports.store.get(client, "scope", period)).ok) {
    await pgRecords(h.db, h.time.iso).put("stuck-walk", client, { n: 0 });
    return null;
  }
  const why = `no scope stored for ${client} ${period}: the walk waits`;
  const t = await count(h, "stuck-walk", client);
  if (t.n >= STUCK_TRIES && h.time.ms() - t.since >= STUCK_AFTER_MS
    && await expectsWork(h, client)) {
    await tellTeam(h, `work-stopped:no-scope:${client}`, client, "no scope",
      `No work runs for ${client}: no scope is stored for ${period} `
      + `after ${t.n} tries. The set-up of this client needs a look.`);
    await tellClient(h, client, "stopped/no-scope");
  }
  return why;
}

/** The kinds of work a client sits waiting for. */
const WAITED_FOR = ["profile-study", "website-order-start"];

/** A unit that is out of tries: told once for each client, kind and
 * reason (ids and dates left out of the reason's name). */
export const unitStopped = (h: ProdHost) =>
  async (u: Pick<Unit, "client" | "kind">, cause: string) => {
    const reason = cause.replace(/[0-9a-f]*\d[0-9a-f-]*/g, "")
      .replace(/\s+/g, " ").slice(0, 80);
    const client = u.client === "host" ? null : u.client;
    await tellTeam(h, `work-stopped:${u.kind}:${u.client}:${reason}`,
      client, u.kind, `Work of the kind ${u.kind} for ${u.client} stopped `
      + `after its last try: ${cause.slice(0, 200)}`);
    if (client && (WAITED_FOR.includes(u.kind) || /no scope/.test(cause))) {
      await tellClient(h, client, `stopped/${u.kind}`);
    }
  };

/** What a clock step came to: the third failure in a row is alerted. */
export async function stepRan(h: ProdHost, step: string, error?: string) {
  if (error === undefined) {
    await pgRecords(h.db, h.time.iso).put("step-fails", step, { n: 0 });
    return;
  }
  const t = await count(h, "step-fails", step);
  if (t.n >= STEP_TRIES) {
    await tellTeam(h, `work-stopped:step:${step}:${t.since}`, null, step,
      `The clock step ${step} failed ${STEP_TRIES} times in a row: `
      + error.slice(0, 200));
  }
}
