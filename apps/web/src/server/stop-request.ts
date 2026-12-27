// A client who asks to stop, in any chat: their words go, whole, to the
// account manager as one row on the team's queue, and the client is told
// the message arrived. Nothing is cancelled, refunded or stopped here.
import { marketingClientLine } from "@payroll/contract";
import { queueClientMessage } from "@payroll/marketing-worker-service";
import { fileMatter } from "@payroll/marketing-worker-service/team-matter";
import { kit } from "./host";
import { STOP_WORDS } from "./stop-words";

/** Who is told. */
export const TOLD = "account-manager";

export const asksToStop = (words: string): boolean =>
  STOP_WORDS.some((w) => w.test(words));

/** `id` names the message, so a second send of it is the same row. */
export async function passStop(client: string, id: string, words: string,
  now: () => string = () => new Date().toISOString()): Promise<void> {
  if (!asksToStop(words)) return;
  const { records, ports } = await kit();
  if (!records) throw new Error("no records: the stop request is not kept");
  const key = `${client}/stop-request/${id}`;
  if (await records.get("senior-queue", key)) return;
  const at = now();
  await fileMatter({ records } as never, key, { client,
    kind: "client-asks-to-stop", at, seat: TOLD, reasons: [words] });
  await queueClientMessage({ host: { ports }, records } as never, { client,
    key: `stop-request/${id}`, kind: "stage", at,
    ...marketingClientLine("support-entry.ack") });
}
