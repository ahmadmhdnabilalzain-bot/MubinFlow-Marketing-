// LEDGER 4ry: every content piece is emailed to the client's sign-up
// address with a preview link the moment it waits for them; one
// reminder goes after 24 h, and the client's window approves it. The mail
// is queued in the client-message outbox (a sender reads it; nothing
// leaves from here). Websites are never mailed this way (4rm).
import { marketingClientLine } from "@payroll/contract";
import { MARKETING_REMINDER_HOURS } from "@payroll/engine/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import { later, toldAt } from "./answer-window";
import { queueClientMessage } from "./client-messages";
import { movesDate, promisedHours, type Told } from "./promise";
import type { ServiceRecords } from "./records";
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
  const base = `piece/${s.artifact}/${s.version}/${s.key ?? "-"}`;
  const line = (id: string) => window === null
    ? marketingClientLine(`${id}-wait`)
    : marketingClientLine(id, { hours: window });
  await queueClientMessage(e, { client, key: `${base}/preview`, at: now,
    kind: "preview", link: previewLink(s),
    ...line("piece.preview") });
  if (waited < MARKETING_REMINDER_HOURS) return;
  await queueClientMessage(e, { client, key: `${base}/reminder`, at: now,
    kind: "reminder", link: previewLink(s),
    ...line("piece.reminder") });
}

type Kept = Told & { was?: number | null; n?: number };

const stamp = (ms: number): string => new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dubai", weekday: "long", day: "numeric", month: "short",
  hour: "2-digit", minute: "2-digit", hour12: false }).format(
  new Date(ms)).replace(/,? (\d\d:\d\d)$/, " at $1");

/** The window to judge a mailed piece by, and where it starts, keeping
 * what the client was told (promise.ts); null when silence may not
 * approve it. A change that moves the date is told to them once. */
export async function pieceWindow(ports: ServicePorts,
  records: ServiceRecords, client: string, s: MarketingStep,
  now: string, hours: number | null, since: string):
  Promise<{ hours: number; since: string } | null> {
  const base = `piece/${s.artifact}/${s.version}/${s.key ?? "-"}`;
  const id = `${client}/${base}`;
  const kept = await records.get<Kept>("window-told", id)
    ?? { told: hours, was: hours, n: 0 };
  if (kept.was !== undefined && movesDate(kept.was, hours)) {
    kept.n = (kept.n ?? 0) + 1;
    await queueClientMessage({ host: { ports }, records }, { client,
      key: `${base}/window/${kept.n}`, at: now, kind: "stage",
      ...(hours === null
        ? marketingClientLine("social.lines.window-changed-wait")
        : marketingClientLine("social.lines.window-changed", { by: stamp(
          Date.parse(kept.told === null ? now : since)
          + hours * 3_600_000) })) });
  }
  kept.was = hours;
  const sent = kept.told === null && kept.n
    ? await toldAt(records, client, `${base}/window/${kept.n}`) : null;
  const win = promisedHours(kept, hours, sent);
  await records.put("window-told", id, kept);
  return win === null ? null
    : { hours: win, since: later(since, kept.from ?? null) };
}
