// The questions agents ask, at each clock step: each is on the team's
// queue, and the note a person ends the row with is the answer (on work
// that failed on an answer, a go-on). None reaches the client (5dq).
import { TEAM_QUEUE } from "@payroll/contract";
import { changeTeamRow, openTeamRow } from "@payroll/contract";
import { marketingAskAnswer, marketingAskClose, marketingAskGoOn,
  marketingAsks, type MarketingAsk }
  from "@payroll/marketing/marketing";
import type { ServiceRecords } from "./records";
import type { ServicePorts } from "./types";

type Row = { status: string; at: string; reasons: string[] };

/** Null where the tasks cannot be read: the walk holds the client and
 * tells of it, and nothing here is opened or closed on the strength of
 * it. */
const asksOf = (ports: ServicePorts, client: string) =>
  marketingAsks(ports.store, client).catch(() => null);

/** The team's row of one question, and the answer a person ended it
 * with. */
async function file(ports: ServicePorts, records: ServiceRecords,
  client: string, question: MarketingAsk, now: string): Promise<void> {
  const key = `${client}/asked/${question.id}`;
  const row = await records.get<Row>(TEAM_QUEUE, key);
  if (row?.status !== "open" || row.reasons[0] !== question.words) {
    await openTeamRow(records, key, { client,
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
  for (const { key, value } of await records.list<Row>(TEAM_QUEUE,
    `${client}/asked/`)) {
    if (value.status !== "open" || waiting.has(key)) continue;
    await changeTeamRow(records, key, { status: "closed" });
  }
}

/** One client's step. */
export async function askedRows(ports: ServicePorts,
  records: ServiceRecords, client: string, now: string): Promise<void> {
  // an unread store closes nothing
  await marketingAskClose(ports.store, client).catch(() => false);
  for (const question of await asksOf(ports, client) ?? []) {
    await file(ports, records, client, question, now);
  }
  await closeAnswered(ports, records, client);
}
