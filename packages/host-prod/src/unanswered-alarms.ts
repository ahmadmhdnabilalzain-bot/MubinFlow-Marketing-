// The last step of a held row (LEDGER 5bz): the account manager's row goes
// to the operations manager at its time; one still unanswered a day after
// that goes on the team's page, for a person. It is filed once and leaves
// by itself when the row is answered or closed.
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { TEAM_QUEUE, type QueueSource } from "./team-queue";

const DAY = 86_400_000;
const KIND = "alarm-unanswered";

export async function queueUnanswered(h: ProdHost, client: string,
  now: number): Promise<void> {
  const got = await h.ports.store.list(client, "alarm",
    (a) => a.escalatedAt !== undefined);
  if (!got.ok) return;
  const records = pgRecords(h.db, h.time.iso);
  for (const { record: a } of got.records) {
    const key = `alarm:${client}:${a.kind}/${a.subject}`;
    const open = a.answer === undefined && a.closedAt === undefined;
    if (open && now - Date.parse(a.escalatedAt!) >= DAY) {
      await records.putIfAbsent(TEAM_QUEUE, key, { client, kind: KIND,
        status: "open", at: a.escalatedAt!,
        reasons: [a.figures] } satisfies QueueSource);
    } else if (!open) {
      const was = await records.get<QueueSource>(TEAM_QUEUE, key);
      if (was?.status === "open") {
        await records.put(TEAM_QUEUE, key, { ...was, status: "released" });
      }
    }
  }
}
