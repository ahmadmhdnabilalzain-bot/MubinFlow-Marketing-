// What Meta tells us afterwards, by call-back: delivery states, a
// person stopping marketing, templates changing state, limits
// changing. There is no call that reads the past, so each call-back is
// checked (X-Hub-Signature-256), kept once (Meta repeats), and turned
// into events; a withdrawal is returned as a record to store.
// Pages read 2026-12-07: webhooks/create-webhook-endpoint, overview,
// reference/messages/status, user_preferences, message_template_
// status_update, phone_number_quality_update, messages (text).
import { createHmac, timingSafeEqual } from "node:crypto";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { Ans, Ctx, Json } from "./api";
import { whoOf } from "./ledger";
import type { Withdrawal } from "./types";

export type WaEvent =
  | { kind: "status"; wamid: string; status: string; at: string;
    phone?: string; errorCode?: number; errorTitle?: string }
  | { kind: "marketing-resumed"; phone: string; at: string }
  | { kind: "inbound"; phone: string; at: string }
  | { kind: "template"; id: string; name: string; language: string;
    event: string; reason?: string }
  | { kind: "limit"; event: string; limit?: string };

export type Read = { events: WaEvent[]; withdrawals: Withdrawal[] };

const iso = (sec: unknown) =>
  new Date(Number(sec) * 1000).toISOString();

async function secret(ctx: Ctx): Promise<string | undefined> {
  const w = ctx.o.webhook;
  if (!w) return undefined;
  const r = await ctx.o.secrets.open(w.holder, w.secretRef, w.adapter);
  if (r.ok) ctx.known.add(r.value);
  return r.ok ? r.value : undefined;
}

/** The GET Meta sends when a call-back address is set up. */
export function verifyChallenge(ctx: Ctx, q: Record<string, string>):
  { ok: true; challenge: string } | { ok: false } {
  const t = ctx.o.webhook?.verifyToken;
  return t && q["hub.mode"] === "subscribe"
    && q["hub.verify_token"] === t && q["hub.challenge"]
    ? { ok: true, challenge: q["hub.challenge"] } : { ok: false };
}

/** Whether `signature` (`sha256=...`) is the body's HMAC. */
function signed(body: string, key: string, signature: string): boolean {
  const want = createHmac("sha256", key).update(body).digest("hex");
  const got = signature.replace(/^sha256=/, "");
  const a = Buffer.from(got), b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

type Sink = Read & { client: string; ctx: Ctx; stops: Set<string> };

async function stop(s: Sink, phone: string, at: string,
  how: Withdrawal["how"], purpose: Withdrawal["purpose"]): Promise<void> {
  await s.ctx.ledger.note(s.client, whoOf(s.client, phone), "stop",
    Date.parse(at));
  s.withdrawals.push({ channel: "whatsapp", purpose, phone, at, how });
}

async function statuses(s: Sink, v: Json): Promise<void> {
  for (const x of (v.statuses ?? []) as Json[]) {
    const e = x.errors?.[0];
    const phone = x.recipient_id ? String(x.recipient_id) : undefined;
    s.events.push({ kind: "status", wamid: String(x.id),
      status: String(x.status), at: iso(x.timestamp),
      ...(phone ? { phone } : {}),
      ...(e ? { errorCode: Number(e.code), errorTitle:
        String(e.title ?? "") } : {}) });
    if (e && Number(e.code) === 131050 && phone) {
      await stop(s, phone, iso(x.timestamp), "delivery-refusal",
        "marketing");
    }
  }
}

async function prefs(s: Sink, v: Json): Promise<void> {
  for (const p of (v.user_preferences ?? []) as Json[]) {
    if (p.category !== "marketing_messages" || !p.wa_id) continue;
    const phone = String(p.wa_id);
    if (p.value === "stop") {
      await stop(s, phone, iso(p.timestamp), "user-setting", "marketing");
    } else if (p.value === "resume") {
      s.events.push({ kind: "marketing-resumed", phone,
        at: iso(p.timestamp) });
    }
  }
}

async function inbound(s: Sink, v: Json): Promise<void> {
  const words = (s.ctx.o.stopWords ?? []).map((w) => w.trim()
    .toLowerCase()).filter(Boolean);
  for (const m of (v.messages ?? []) as Json[]) {
    if (!m.from) continue;
    const phone = String(m.from);
    const at = iso(m.timestamp);
    await s.ctx.ledger.note(s.client, whoOf(s.client, phone), "inbound",
      Date.parse(at));
    s.events.push({ kind: "inbound", phone, at });
    const text = m.type === "text" ? String(m.text?.body ?? "") : "";
    if (words.includes(text.trim().toLowerCase())) {
      await stop(s, phone, at, "stop-word", "all");
    }
  }
}

function accountLevel(s: Sink, field: string, v: Json): void {
  if (field === "message_template_status_update") {
    s.events.push({ kind: "template", id: String(v.message_template_id),
      name: String(v.message_template_name),
      language: String(v.message_template_language), event:
        String(v.event), ...(v.reason ? { reason: String(v.reason) }
        : {}) });
  } else if (field === "phone_number_quality_update") {
    const l = v.max_daily_conversations_per_business ?? v.current_limit;
    s.events.push({ kind: "limit", event: String(v.event),
      ...(l ? { limit: String(l) } : {}) });
  }
}

/** Checks, keeps once and reads one call-back. */
export async function readCallback(ctx: Ctx, client: string,
  body: string, signature: string | undefined): Ans<Read & {
    duplicate?: boolean }> {
  const app = await secret(ctx);
  if (!app) return marketingRefuse("not-connected", "no app secret "
    + "is configured to check call-backs");
  if (!signature || !signed(body, app, signature)) {
    return marketingRefuse("bad-signature",
      "the call-back is not signed with the app secret");
  }
  let j: Json;
  try { j = JSON.parse(body) as Json; } catch {
    return marketingRefuse("invalid-input", "the call-back is not JSON");
  }
  // Marked as read only once it has been read through, so that Meta's
  // repeat of a call-back we failed on still gives its withdrawals.
  const key = `cb:${whoOf(client, body)}`;
  await ctx.ledger.open(client, key, "callback");
  if ((await ctx.ledger.items(client, key))["*"]) return marketingOk({
    events: [], withdrawals: [], duplicate: true });
  const s: Sink = { client, ctx, events: [], withdrawals: [],
    stops: new Set() };
  await dispatch(s, j);
  await ctx.ledger.claimItem(client, key, "*");
  return marketingOk({ events: s.events, withdrawals: s.withdrawals });
}

async function dispatch(s: Sink, j: Json): Promise<void> {
  for (const en of (j.entry ?? []) as Json[]) {
    for (const c of (en.changes ?? []) as Json[]) {
      const v = (c.value ?? {}) as Json;
      if (c.field === "messages") {
        await statuses(s, v); await inbound(s, v);
      } else if (c.field === "user_preferences") await prefs(s, v);
      else accountLevel(s, String(c.field), v);
    }
  }
}
