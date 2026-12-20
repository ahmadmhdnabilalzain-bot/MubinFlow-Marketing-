// Follow-ups of our own client record (LEDGER 4qt): "no host yet" is
// raised by the flow when a zip is delivered, queues a friendly
// reminder after 30 and again after 90 days (queued only: nothing is
// sent here), and closes when the client connects a host.
import {
  MARKETING_NO_HOST_REMINDER_DAYS, marketingFollowUpId,
  type MarketingClientMessage, type MarketingFollowUp,
} from "@payroll/contract";
import { marketingOk, type MarketingAnswer } from "../ports/common";
import type { MarketingStoreOps } from "../ports/store";
import { marketingLogIn, type MarketingJobEnv } from "./job";
import { marketingReminderText } from "./zip-delivery-text";

const DAY = 86_400_000;
type A<T extends object = object> = Promise<MarketingAnswer<T, string>>;

/** Raises "no host yet" for a delivered job, inside a transaction the
 * caller holds, with its reminders at 30 and 90 days. */
export async function marketingRaiseNoHost(tx: MarketingStoreOps,
  client: string, job: string, at: string): A<{ followUp:
    MarketingFollowUp }> {
  const t = Date.parse(at);
  const followUp: MarketingFollowUp = { id: marketingFollowUpId(job,
    "no-host-yet"), client, jobNumber: job, kind: "no-host-yet",
  state: "open", raisedAt: at,
  reminders: MARKETING_NO_HOST_REMINDER_DAYS.map((d) => ({ afterDays: d,
    dueAt: new Date(t + d * DAY).toISOString() })) };
  const made = await tx.create(client, "client-followup", followUp);
  return made.ok ? marketingOk({ followUp }) : made;
}

/** Closes the open "no host yet" of a job once a host is connected.
 * Nothing open is no error: a job with a host from the start has none. */
export async function marketingCloseNoHostIn(tx: MarketingStoreOps,
  client: string, job: string, at: string, by: string):
  A<{ closed: boolean }> {
  const got = await tx.get(client, "client-followup",
    marketingFollowUpId(job, "no-host-yet"));
  if (!got.ok || got.record.state === "closed") {
    return marketingOk({ closed: false });
  }
  const next: MarketingFollowUp = { ...got.record, state: "closed",
    closedAt: at, closedBy: by };
  const put = await tx.replace(client, "client-followup", next,
    got.version);
  return put.ok ? marketingOk({ closed: true }) : put;
}

/** The reminders that are due at `now` and not yet queued, each queued
 * as a message for the client. Run by the daily runner; running it
 * twice queues nothing twice. */
export async function marketingFollowUpTick(env: MarketingJobEnv,
  client: string): A<{ queued: string[] }> {
  return env.store.transaction(client, async (tx) => {
    const all = await tx.list(client, "client-followup");
    if (!all.ok) return all;
    const queued: string[] = [];
    for (const f of all.records) {
      if (f.record.state !== "open") continue;
      const r = await queueDue(tx, f.record, f.version, env.now);
      if (!r.ok) return r;
      queued.push(...r.queued);
    }
    return marketingOk({ queued });
  });
}

const SYSTEM = { kind: "system", id: "follow-up-tick" } as const;

async function queueDue(tx: MarketingStoreOps, f: MarketingFollowUp,
  version: number, clock: () => string): A<{ queued: string[] }> {
  const queued: string[] = [], now = clock();
  const reminders = [...f.reminders];
  for (const [i, r] of reminders.entries()) {
    if (r.queuedAt || r.dueAt > now) continue;
    const id = `${f.id}/reminder-${r.afterDays}`;
    const m: MarketingClientMessage = { id, client: f.client,
      jobNumber: f.jobNumber, direction: "out", state: "queued",
      reason: `reminder-${r.afterDays}`,
      text: marketingReminderText(f.jobNumber, r.afterDays), at: now };
    const made = await tx.create(f.client, "client-message", m);
    if (!made.ok) return made;
    reminders[i] = { ...r, queuedAt: now, message: id };
    queued.push(id);
    const ev = await marketingLogIn(tx, clock, { client: f.client,
      job: f.jobNumber, by: SYSTEM, kind: "follow-up", ref: id,
      what: `Reminder after ${r.afterDays} days queued for the client` });
    if (!ev.ok) return ev;
  }
  if (queued.length === 0) return marketingOk({ queued });
  const put = await tx.replace(f.client, "client-followup",
    { ...f, reminders }, version);
  return put.ok ? marketingOk({ queued }) : put;
}
