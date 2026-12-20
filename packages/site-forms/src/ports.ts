// The two doors an enquiry can go through, as ports: the host gives
// the client's own CRM connector and a mail door. A door answers `ok`
// or a refusal with a code; nothing here throws for a refusal.
import type { CrmConnector } from "@payroll/marketing-connect-crm";

/** The CRM door: the connector's own `writeLead` (it screens first,
 * holds a flagged lead for the client and writes once per key). */
export type CrmPort = Pick<CrmConnector, "writeLead">;

/** What the client's inbox is handed: one plain note. */
export type InboxNote = {
  idempotencyKey: string; to: string; subject: string; text: string;
};
export type InboxAnswer =
  | { ok: true; ref: string }
  | { ok: false; code: string; message: string };

/** The mail door: `deliver` once per key. */
export type InboxPort = {
  deliver(cap: unknown, client: string, note: InboxNote):
    Promise<InboxAnswer>;
};
