// A local stand-in for Stripe, following its published pages (see
// pay-stripe/src/shop.ts): accounts by key, webhook endpoints, Checkout
// Sessions with idempotency and `expires_at` limits, refunds, signed
// events. No network and no real money.
import { createHmac, randomBytes } from "node:crypto";
import type { Http, HttpRequest } from "@payroll/marketing-pay-stripe";

export type Session = {
  id: string; url: string; account: string; amount: number;
  metadata: Record<string, string>; expires: number; intent: string;
  status: "open" | "complete" | "expired";
  payment_status: "paid" | "unpaid"; refunded: number;
};
type Hook = { id: string; account: string; url: string; secret: string;
  events: string[] };

export function stripeStandin(now: () => number) {
  const keys = new Map<string, { account: string; rights: boolean }>();
  const sessions = new Map<string, Session>();
  const hooks = new Map<string, Hook>();
  const once = new Map<string, { body: string; reply: [number, object] }>();
  const calls: string[] = [];
  const state = { down: false, refuseRefunds: false };
  let n = 0;
  const id = (p: string) => `${p}_${++n}${randomBytes(4).toString("hex")}`;
  const err = (status: number, code: string): [number, object] =>
    [status, { error: { type: "invalid_request_error", code } }];

  const view = (s: Session) => ({ id: s.id, object: "checkout.session",
    url: s.url, amount_total: s.amount, currency: "aed",
    metadata: s.metadata, expires_at: s.expires,
    payment_intent: s.status === "complete" ? s.intent : null,
    status: s.status === "open" && s.expires * 1000 <= now()
      ? "expired" : s.status, payment_status: s.payment_status });

  function create(account: string, f: URLSearchParams): [number, object] {
    const expires = Number(f.get("expires_at"));
    const secs = expires - now() / 1000;
    if (secs < 1800 || secs > 86_400) return err(400, "expires_at_invalid");
    const s: Session = { id: id("cs"), url: "", account, expires,
      amount: Number(f.get("line_items[0][price_data][unit_amount]")),
      metadata: { client: f.get("metadata[client]")!,
        order: f.get("metadata[order]")! },
      intent: id("pi"), status: "open", payment_status: "unpaid",
      refunded: 0 };
    s.url = `https://checkout.stripe.test/${s.id}`;
    sessions.set(s.id, s);
    return [200, view(s)];
  }

  function refund(account: string, f: URLSearchParams): [number, object] {
    const s = [...sessions.values()].find((x) => x.account === account
      && x.intent === f.get("payment_intent"));
    if (!s || s.payment_status !== "paid") return err(404, "missing");
    const amount = Number(f.get("amount"));
    if (s.refunded >= s.amount) return err(400, "charge_already_refunded");
    if (state.refuseRefunds) return err(402, "balance_insufficient");
    s.refunded += amount;
    return [200, { id: id("re"), status: "succeeded", amount }];
  }

  function hook(account: string, f: URLSearchParams): [number, object] {
    const h: Hook = { id: id("we"), account, url: f.get("url")!,
      secret: `whsec_${randomBytes(12).toString("hex")}`,
      events: f.getAll("enabled_events[]") };
    if (!h.url.startsWith("https://")) return err(400, "url_invalid");
    hooks.set(h.id, h);
    return [200, { id: h.id, url: h.url, secret: h.secret }];
  }

  function route(account: string, r: HttpRequest): [number, object] {
    const { pathname } = new URL(r.url);
    const f = new URLSearchParams(r.body ?? "");
    const [, , a, b, c] = pathname.split("/");
    if (a === "checkout" && b === "sessions") {
      if (r.method === "POST") return create(account, f);
      if (!c) return [200, { data: [], has_more: false }];
      const s = sessions.get(c);
      return s?.account === account ? [200, view(s)]
        : err(404, "resource_missing");
    }
    if (a === "refunds") return refund(account, f);
    if (a === "webhook_endpoints" && r.method === "POST") {
      return hook(account, f);
    }
    if (a === "webhook_endpoints" && r.method === "DELETE") {
      return hooks.get(b!)?.account === account && hooks.delete(b!)
        ? [200, { id: b, deleted: true }] : err(404, "resource_missing");
    }
    return err(404, "unrecognised");
  }

  const http: Http = async (r) => {
    calls.push(`${r.method} ${new URL(r.url).pathname}`);
    if (state.down) throw new Error("no answer");
    const who = keys.get(r.headers.authorization?.slice(7) ?? "");
    const reply = (x: [number, object]) =>
      ({ status: x[0], body: JSON.stringify(x[1]) });
    if (!who) return reply(err(401, "invalid_api_key"));
    if (!who.rights) return reply(err(403, "permission"));
    const k = r.headers["idempotency-key"];
    const held = k ? once.get(`${who.account}:${k}`) : undefined;
    if (held) {
      return reply(held.body === r.body ? held.reply
        : err(400, "idempotency_error"));
    }
    const out = route(who.account, r);
    if (k) once.set(`${who.account}:${k}`, { body: r.body!, reply: out });
    return reply(out);
  };

  /** A signed delivery, as Stripe's endpoint would get it. */
  function event(sessionId: string, type = "checkout.session.completed",
    secretOf?: string) {
    const s = sessions.get(sessionId)!;
    const h = [...hooks.values()].find((x) => x.account === s.account);
    const body = JSON.stringify({ id: id("evt"), type,
      data: { object: view(s) } });
    const t = Math.floor(now() / 1000);
    const v1 = createHmac("sha256", secretOf ?? h!.secret)
      .update(`${t}.${body}`).digest("hex");
    return { url: h!.url, body, signature: `t=${t},v1=${v1}` };
  }

  return { http, calls, sessions, hooks, state, event,
    key: (key: string, account: string, rights = true) => {
      keys.set(key, { account, rights });
      return key;
    },
    /** The buyer pays on the hosted page. */
    pay: (sessionId: string) => Object.assign(sessions.get(sessionId)!,
      { status: "complete", payment_status: "paid" }),
  };
}
export type Standin = ReturnType<typeof stripeStandin>;
