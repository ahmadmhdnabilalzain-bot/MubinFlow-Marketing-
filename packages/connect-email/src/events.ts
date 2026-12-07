// What happened to the mail: delivered, bounced, complained, opened,
// clicked, unsubscribed. Read from Mailgun's events API (pages read
// 2026-12-07; the page calls it deprecated for the Logs API, whose
// answer shape its page does not show). One call per event name; the
// next page is followed only on Mailgun's own host. An event's time
// is read as the reference says (nanoseconds) or the manual says
// (seconds), by its size. The recipient is `envelope.targets`.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { EmailCtx } from "./ctx";
import { isDomain, openKey, tidy, type Ans, type Json } from "./mailgun";
import { pages, type Withdrawal } from "./suppress";

export type EmailEvent = {
  id: string; at: string; address: string; messageId: string;
  kind: "accepted" | "rejected" | "delivered" | "bounced" | "deferred"
    | "complained" | "opened" | "clicked" | "unsubscribed";
  /** Mailgun's own words for a failure, as data. */
  reason?: string;
};
const NAMES = ["accepted", "rejected", "delivered", "failed", "opened",
  "clicked", "complained", "unsubscribed"] as const;

function seconds(t: unknown): number | undefined {
  if (typeof t !== "number" || !Number.isFinite(t) || t <= 0) {
    return undefined;
  }
  return t > 1e17 ? t / 1e9 : t > 1e11 ? t / 1e3 : t;
}

function shape(e: Json): EmailEvent | undefined {
  const s = seconds(e.timestamp);
  const address = tidy(e.envelope?.targets
    ?? e.message?.headers?.to, 254).toLowerCase();
  const name = String(e.event);
  if (s === undefined || !address.includes("@") || !e.id) return undefined;
  const kind = name === "failed"
    ? (e.severity === "permanent" ? "bounced" : "deferred") : name;
  if (!NAMES.includes(name as never) && name !== "failed") return undefined;
  const why = e["delivery-status"]?.message ?? e["delivery-status"]
    ?.description ?? e.reject?.reason;
  return { id: tidy(e.id, 120), at: new Date(s * 1000).toISOString(),
    address, kind: kind as EmailEvent["kind"],
    messageId: tidy(e.message?.headers?.["message-id"], 200),
    ...(why ? { reason: tidy(why) } : {}) };
}

const cause = {
  unsubscribed: "unsubscribe", complained: "complaint",
  bounced: "hard-bounce" } as const;

/** The withdrawals an event list holds. */
export function withdrawalsOf(client: string, ev: EmailEvent[]):
Withdrawal[] {
  return ev.flatMap((e) => e.kind in cause ? [{ client, address: e.address,
    kind: "marketing-email" as const, withdrawnAt: e.at,
    cause: cause[e.kind as keyof typeof cause],
    evidence: `mailgun event ${e.id}` }] : []);
}

/** `readEvents`: events from `from` to `to` (ISO), oldest first. */
export async function readEvents(ctx: EmailCtx, client: string,
  i: { domain: unknown; from: unknown; to: unknown }):
  Ans<{ events: EmailEvent[]; withdrawals: Withdrawal[];
    partial: boolean }> {
  const a = typeof i?.from === "string" ? Date.parse(i.from) : NaN;
  const b = typeof i?.to === "string" ? Date.parse(i.to) : NaN;
  if (!isDomain(i?.domain) || Number.isNaN(a) || Number.isNaN(b) || a >= b) {
    return marketingRefuse("invalid-input",
      "domain, and from before to (ISO times)");
  }
  const k = await openKey(ctx, client);
  if (!k.ok) return k;
  const events: EmailEvent[] = [];
  let partial = false;
  for (const name of NAMES) {
    const r = await pages(ctx, client, k.key, { path:
      `/v3/${encodeURIComponent(i.domain)}/events`, query: { event: name,
      begin: Math.floor(a / 1000), end: Math.floor(b / 1000),
      ascending: "yes", limit: 300 } }, `/v3/${i.domain}/events/`);
    if (!r.ok) return r;
    partial ||= r.more;
    events.push(...r.items.flatMap((x) => shape(x) ?? []));
  }
  events.sort((x, y) => x.at < y.at ? -1 : 1);
  return marketingOk({ events, withdrawals: withdrawalsOf(client, events),
    partial });
}
