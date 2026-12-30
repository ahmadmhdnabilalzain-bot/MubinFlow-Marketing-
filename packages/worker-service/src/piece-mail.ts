// LEDGER 4ry: every content piece is emailed to the client's sign-up
// address with a preview link the moment it waits for them; one
// reminder goes after 24 h, and the client's window approves it. The mail
// is queued in the client-message outbox (a sender reads it; nothing
// leaves from here). Websites are never mailed this way (4rm).
import { noteNudge } from "./silence-nudge";
import { marketingClientLine } from "@payroll/contract";
import { MARKETING_REMINDER_HOURS } from "@payroll/engine/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  marketingAboutNote, marketingTalkShut,
} from "@payroll/marketing/marketing";
import { queueClientMessage } from "./client-messages";
import type { ServiceRecords } from "./records";
import { talkHoldRow } from "./talk-holds";
import type { ServicePorts } from "./types";

/** The id-free path of a piece's preview; sign-in is needed to open it. */
export const previewLink = (s: MarketingStep) =>
  `/preview/${encodeURIComponent(s.key ?? "")}/${s.version}`;

/** Queues the preview mail at once, and the reminder after 24 h; each
 * once. `waited`: hours since the client was told; `window`: their
 * hours, or null when nothing goes out without their answer. */
export async function mailPiece(ports: ServicePorts,
  records: ServiceRecords, client: string, s: MarketingStep,
  now: string, waited: number, window: number | null): Promise<void> {
  const e = { host: { ports }, records };
  // held by a talk about the piece: asked again at the next tick
  const shut = await marketingTalkShut(ports.store, client,
    await marketingAboutNote(ports.store, client, { key:
      `piece/${s.artifact}/${s.version}/${s.key ?? "-"}` })
      ?? { order: "order-unknown", piece: [s.artifact] });
  await talkHoldRow(records, client,
    `mail/${s.artifact}/${s.version}/${s.key ?? "-"}`, shut, now);
  if (shut) return;
  const base = `piece/${s.artifact}/${s.version}/${s.key ?? "-"}`;
  const line = (id: string) => window === null
    ? marketingClientLine(`${id}-wait`)
    : marketingClientLine(id, { hours: window });
  await queueClientMessage(e, { client, key: `${base}/preview`, at: now,
    kind: "preview", link: previewLink(s),
    ...line("piece.preview") });
  if (waited < MARKETING_REMINDER_HOURS) return;
  const queued = await queueClientMessage(e, { client,
    key: `${base}/reminder`, at: now, kind: "reminder",
    link: previewLink(s), ...line("piece.reminder") });
  if (queued && window !== null) await noteNudge(records, client, base,
    { key: `${base}/reminder`, at: now, until: new Date(Date.parse(now)
      + (window - waited) * 3_600_000).toISOString() });
}
