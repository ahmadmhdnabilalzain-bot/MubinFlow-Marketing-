// The filing of a stop request (stop-request.ts), loaded as Node loads it
// (never bundled into a page): it needs the whole worker service.
import {
  fileMatter, queueClientMessage, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { marketingClientLine } from "@payroll/contract";

export async function fileStop(records: ServiceRecords, ports: unknown,
  o: { client: string; id: string; words: string; seat: string;
    at: string; ids?: readonly string[] | undefined }): Promise<void> {
  const { client, id, at } = o;
  const key = `${client}/stop-request/${id}`;
  for (const one of new Set([id, ...o.ids ?? []])) {
    if (await records.get("senior-queue",
      `${client}/stop-request/${one}`)) return;
  }
  await fileMatter({ records } as never, key, { client,
    kind: "client-asks-to-stop", at, seat: o.seat, reasons: [o.words] });
  await queueClientMessage({ host: { ports }, records } as never, { client,
    key: `stop-request/${id}`, kind: "stage", at,
    ...marketingClientLine("support-entry.ack") });
}
