// Free-form replies inside the customer-service window, and the
// account's health read back. Pages read 2026-12-07: messages/
// send-messages (the 24-hour window), messaging-limits, phone-numbers.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { call, nowMs, type Ans, type Ctx } from "./api";
import { whoOf } from "./ledger";
import { digitsOf } from "./rules";
import { finish, openKey, validKey } from "./once";
import type { WaAccount } from "./types";

const DAY_MS = 86_400_000;

export type ReplyInput = {
  idempotencyKey: string; phone: string; text: string;
};

/** A free-form text, only while the person's last message is under
 * 24 hours old and they have not asked to stop since. */
export async function reply(ctx: Ctx, client: string, a: WaAccount,
  i: ReplyInput): Ans<{ wamid: string; replayed?: boolean }> {
  const digits = digitsOf(i.phone);
  if (!validKey(i.idempotencyKey) || !digits || !i.text?.trim()) {
    return marketingRefuse("invalid-input",
      "a reply needs a key, a number and some text");
  }
  const o = await openKey(ctx, client, i.idempotencyKey, "reply", i);
  if (!o.ok) return o;
  if (o.first) return marketingOk({ ...o.first, replayed: true } as unknown as
    { wamid: string });
  const now = await nowMs(ctx);
  const who = whoOf(client, digits);
  const inbound = await ctx.ledger.last(client, who, "inbound");
  const stop = await ctx.ledger.last(client, who, "stop");
  if (now === undefined || inbound === undefined
    || now - inbound >= DAY_MS || (stop !== undefined && stop >= inbound)) {
    return marketingRefuse("window-closed", "no open customer-service "
      + "window for that person: use an approved template instead");
  }
  if (!await ctx.ledger.claimItem(client, i.idempotencyKey, who)) {
    return marketingRefuse("outcome-unknown", "an earlier try of this "
      + "key did not finish; its outcome is not known");
  }
  const r = await call(ctx, client, a, { method: "POST",
    path: `${a.phoneNumberId}/messages`, body: {
      messaging_product: "whatsapp", recipient_type: "individual",
      to: digits, type: "text", text: { body: i.text } } });
  if (!r.ok) {
    if (r.code !== "outcome-unknown") await ctx.ledger
      .releaseItem(client, i.idempotencyKey, who);
    return r;
  }
  const wamid = String(r.json.messages?.[0]?.id ?? "");
  await finish(ctx, client, i.idempotencyKey, { wamid });
  return marketingOk({ wamid });
}

/** Meta's names for the limit tiers the page and the reference list;
 * a name not listed is passed on and not turned into a number. */
const TIERS: Record<string, number> = { TIER_50: 50, TIER_250: 250,
  TIER_1K: 1000, TIER_10K: 10_000, TIER_100K: 100_000 };

export type Health = {
  quality: string; status: string; messagingLimit: string;
  /** People per rolling 24 hours; undefined for unlimited or a name
   * this package does not know. */
  limitPeople?: number;
};

/** The number's quality rating and messaging limit, read back. */
export async function health(ctx: Ctx, client: string, a: WaAccount):
  Ans<{ health: Health }> {
  const r = await call(ctx, client, a, { method: "GET",
    path: a.phoneNumberId, query: { fields: "quality_rating,status,"
      + "whatsapp_business_manager_messaging_limit" } });
  if (!r.ok) return r;
  const tier = String(r.json.whatsapp_business_manager_messaging_limit
    ?? "UNKNOWN");
  const people = TIERS[tier];
  if (people !== undefined) ctx.limits.set(client, people);
  else ctx.limits.delete(client);
  return marketingOk({ health: { quality: String(r.json.quality_rating
    ?? "UNKNOWN"), status: String(r.json.status ?? "UNKNOWN"),
  messagingLimit: tier, ...(people === undefined ? {}
    : { limitPeople: people }) } });
}
