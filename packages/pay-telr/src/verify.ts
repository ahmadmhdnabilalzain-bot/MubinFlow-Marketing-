// Telr's call-back ("transaction advice"): an HTTP POST of form fields
// whose `tran_check` is a SHA-1 over the secret key and fifteen named
// fields, joined by colons. Read 2026-12-11:
//   https://telr-api.readme.io/reference/webhook.md
// Not found on that page: any time stamp to bound a replay (the same
// advice is sent up to three times, so the event id is the guard), and
// whether `tran_order` is on (it is off by default, so the cart ID
// carries our reference instead).
import { createHash } from "node:crypto";
import {
  refuse, sameSignature, type PayCode, type PayEvent, type R,
} from "@payroll/marketing-signup";
import { filsOf } from "./money";
import type { Mode } from "./options";

export const SIGNED_FIELDS = ["tran_store", "tran_type", "tran_class",
  "tran_test", "tran_ref", "tran_prevref", "tran_firstref", "tran_order",
  "tran_currency", "tran_amount", "tran_cartid", "tran_desc",
  "tran_status", "tran_authcode", "tran_authmessage"] as const;

/** SHA-1 of `secret:v1:v2:...` (trimmed, empty when missing). */
export function adviceCheck(f: URLSearchParams, secret: string): string {
  const text = [secret, ...SIGNED_FIELDS.map((k) => (f.get(k) ?? "").trim())]
    .join(":");
  return createHash("sha1").update(text).digest("hex");
}

export function signatureOk(f: URLSearchParams, secret: string): boolean {
  const got = (f.get("tran_check") ?? "").trim().toLowerCase();
  return /^[0-9a-f]{40}$/.test(got)
    && sameSignature(adviceCheck(f, secret), got);
}

/** `<client>.<period>.<key hash>` back into its parts. */
export function partsOf(cart: string):
{ client: string; period: string } | null {
  const p = cart.split(".");
  return p.length === 3 && p[0] && p[1] && /^[0-9a-f]{12}$/.test(p[2] ?? "")
    ? { client: p[0], period: p[1] } : null;
}

/** Why a payment's mode disagrees with the setup's, or null. */
const modeMix = (test: boolean, mode: Mode): string | null =>
  test === (mode === "test") ? null : mode === "live"
    ? "A test payment reached a live setup."
    : "A live payment reached a test setup.";

const MONEY = new Set(["sale", "capture"]);
const HELD = new Set(["auth"]);

/** The event of a signed advice, or a refusal. Only a sale or capture
 * that is authorised (`A`) is paid; `H` (on hold) and an `auth` wait for
 * the capture; a refund, void or release is not for us. */
export function eventOf(f: URLSearchParams, o: { store: string | null;
  mode: Mode }): R<{ event: PayEvent }, PayCode> {
  const g = (k: string) => (f.get(k) ?? "").trim();
  const type = g("tran_type").toLowerCase(), status = g("tran_status");
  if (o.store && g("tran_store") !== o.store) {
    return refuse("bad-event", "The advice is for another store.");
  }
  const mix = modeMix(g("tran_test") === "1", o.mode);
  if (mix) return refuse("not-for-us", mix);
  if (!MONEY.has(type) && !HELD.has(type)) {
    return refuse("not-for-us", "Not a payment: refunds and voids wait.");
  }
  const parts = partsOf(g("tran_cartid")), amount = filsOf(g("tran_amount"));
  if (!parts || amount === null || !/^[A-Za-z]{3}$/.test(g("tran_currency"))
    || !g("tran_ref")) {
    return refuse(parts ? "bad-event" : "not-for-us",
      parts ? "The advice lacks our fields."
        : "A payment this product did not start.");
  }
  const kind = status === "A" && MONEY.has(type) ? "paid"
    : status === "A" || status === "H" ? null : "failed";
  if (!kind) return refuse("not-for-us",
    "Authorised but not yet paid: on hold or awaiting capture.");
  return { ok: true, event: { id: `${g("tran_ref")}:${type}:${status}`,
    kind, session: g("tran_cartid"), client: parts.client,
    period: parts.period, amount, currency: g("tran_currency")
      .toUpperCase() } };
}
