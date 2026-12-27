// The questions agents ask a person, at each clock step. The team's are
// on the team's queue, and the note a person ends the row with is the
// answer (on work that failed on an answer, a go-on). The client is told
// once the account manager's words wait for them, reminded after a day,
// and the team sees an unanswered one after two.
import { MARKETING_REMINDER_HOURS, MARKETING_FIRST_WINDOW_HOURS }
  from "@payroll/engine/marketing";
import { marketingAskAnswer, marketingAskClose, marketingAskGoOn,
  marketingAsks, type MarketingAsk }
  from "@payroll/marketing/marketing";
import type { ServiceRecords } from "./records";
import type { ServicePorts } from "./types";

type Row = { status: string; at: string; reasons: string[] };
const HOUR = 3_600_000;

/** Null where the tasks cannot be read: the walk holds the client and
 * tells of it, and nothing here is opened or closed on the strength of
 * it. */
const asksOf = (ports: ServicePorts, client: string) =>
  marketingAsks(ports.store, client).catch(() => null);

/** One inbox line to the client owner, made once for each `key`. */
async function tell(ports: ServicePorts, client: string,
  question: MarketingAsk, key: string): Promise<void> {
  const sw = await ports.store.get(client, "switch", client);
  if (!sw.ok) return;
  await ports.notify.put(client, { to: { kind: "user",
    userId: sw.record.changedBy.userId, role: "client-owner" },
  kind: "to-read", refersTo: [question.id], idempotencyKey: key });
}

/** Nothing is told before the account manager's words are there. */
async function remind(ports: ServicePorts, client: string,
  question: MarketingAsk, now: string): Promise<void> {
  if (!question.say) return;
  await tell(ports, client, question, `asked-${question.id}`);
  const hours = (Date.parse(now) - Date.parse(question.say.at)) / HOUR;
  if (hours >= MARKETING_REMINDER_HOURS) {
    await tell(ports, client, question, `remind-${question.id}`);
  }
}

/** The team's row of one question, and the answer a person ended it
 * with. */
async function file(ports: ServicePorts, records: ServiceRecords,
  client: string, question: MarketingAsk, now: string): Promise<void> {
  const key = `${client}/asked/${question.id}`;
  const row = await records.get<Row>("senior-queue", key);
  if (row?.status !== "open" || row.reasons[0] !== question.words) {
    await records.put("senior-queue", key, { client,
      order: question.job ?? "-", seat: "account-manager", kind: "agent-asks",
      status: "open", at: now, reasons: [question.words],
      by: { kind: "system", id: "asked-rows" } });
    return;
  }
  const work = await records.get<{ of: string; done?: { note: string } }>(
    "senior-queue-work", key);
  if (work?.of !== row.at || !work.done) return;
  if (question.failed) {
    await marketingAskGoOn(ports.store, client, question.id, now);
  } else {
    await marketingAskAnswer(ports.store, client, question.id, work.done.note);
  }
}

/** Closes the rows whose question no longer waits. */
async function closeAnswered(ports: ServicePorts, records: ServiceRecords,
  client: string): Promise<void> {
  const asks = await asksOf(ports, client);
  if (asks === null) return;
  const waiting = new Set(asks.map((a) => `${client}/asked/${a.id}`));
  for (const { key, value } of await records.list<Row>("senior-queue",
    `${client}/asked/`)) {
    if (value.status !== "open" || waiting.has(key)) continue;
    await records.put("senior-queue", key, { ...value, status: "closed" });
  }
}

/** One client's step. */
export async function askedRows(ports: ServicePorts,
  records: ServiceRecords, client: string, now: string): Promise<void> {
  // an unread store closes nothing
  await marketingAskClose(ports.store, client).catch(() => false);
  for (const question of await asksOf(ports, client) ?? []) {
    const hours = (Date.parse(now) - Date.parse(question.at)) / HOUR;
    if (question.to === "client") await remind(ports, client, question, now);
    if (question.to === "team" || hours >= MARKETING_FIRST_WINDOW_HOURS) {
      await file(ports, records, client, question, now);
    }
  }
  await closeAnswered(ports, records, client);
}
