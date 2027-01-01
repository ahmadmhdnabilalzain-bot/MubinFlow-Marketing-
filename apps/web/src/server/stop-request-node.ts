// The filing of a stop request (stop-request.ts), loaded as Node loads it
// (never bundled into a page): it needs the whole worker service.
import {
  fileMatter, queueClientMessage, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import {
  marketingClientLine, rowSeat, TEAM_QUEUE,
} from "@payroll/contract";

export async function fileStop(records: ServiceRecords, ports: unknown,
  o: { client: string; id: string; words: string; seat: string;
    at: string; ids?: readonly string[] | undefined }): Promise<void> {
  const { client, id, at } = o;
  const key = `${client}/stop-request/${id}`;
  // a row under another message of the same turn: nothing more is owed
  for (const one of o.ids ?? []) {
    if (one !== id && await records.get(TEAM_QUEUE,
      `${client}/stop-request/${one}`)) return;
  }
  // a second send files no second row; the answer is still owed where
  // the first one failed after the row (the message has its own key)
  if (!await records.get(TEAM_QUEUE, key)) {
    await fileMatter({ records } as never, key, { client,
      kind: "client-asks-to-stop", at,
      seat: rowSeat(o.seat, `the stop request ${id}`), reasons: [o.words] });
  }
  await queueClientMessage({ host: { ports }, records } as never, { client,
    key: `stop-request/${id}`, kind: "stage", at,
    ...marketingClientLine("support-entry.ack") });
}
