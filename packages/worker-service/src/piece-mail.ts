// LEDGER 4ry: every content piece is emailed to the client's sign-up
// address with a preview link the moment it waits for them; one
// reminder goes after 24 h, and 48 h of silence approve it. The mail
// is queued in the client-message outbox (a sender reads it; nothing
// leaves from here). Websites are never mailed this way (4rm).
import { marketingClientLine } from "@payroll/contract";
import { MARKETING_REMINDER_HOURS } from "@payroll/engine/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import { queueClientMessage } from "./client-messages";
import type { ServiceRecords } from "./records";
import type { ServicePorts } from "./types";

/** The id-free path of a piece's preview; sign-in is needed to open it. */
export const previewLink = (s: MarketingStep) =>
  `/preview/${encodeURIComponent(s.key ?? "")}/${s.version}`;

/** Queues the preview mail at once, and the reminder after 24 h; each
 * once. `waited`: hours since the piece began to wait. */
export async function mailPiece(ports: ServicePorts,
  records: ServiceRecords, client: string, s: MarketingStep,
  now: string, waited: number, window: number): Promise<void> {
  const e = { host: { ports }, records };
  const base = `piece/${s.artifact}/${s.version}/${s.key ?? "-"}`;
  const hours = { hours: window };
  await queueClientMessage(e, { client, key: `${base}/preview`, at: now,
    kind: "preview", link: previewLink(s),
    ...marketingClientLine("piece.preview", hours) });
  if (waited < MARKETING_REMINDER_HOURS) return;
  await queueClientMessage(e, { client, key: `${base}/reminder`, at: now,
    kind: "reminder", link: previewLink(s),
    ...marketingClientLine("piece.reminder", hours) });
}
