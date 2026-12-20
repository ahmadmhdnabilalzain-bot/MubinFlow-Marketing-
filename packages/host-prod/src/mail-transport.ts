// The mail port (LEDGER 4kg: no live send without the owner): the sender
// hands a message to a transport and learns whether the provider took it.
// The owner has not chosen a provider, so there are two adapters: a
// generic HTTPS one set by the environment (the key is put on the request
// by the network proxy, so none is held here) and a recorder for tests.
export type MailMessage = { id: string; to: string; subject: string;
  html: string; text: string };
export type MailResult = { ok: true; providerId: string }
  | { ok: false; error: string };
export interface MailTransport {
  /** The host the mail goes to, for the report (never a key). */
  readonly name: string;
  send(m: MailMessage): Promise<MailResult>;
}

type Env = Record<string, string | undefined>;
type Fetch = (url: string, init: RequestInit) => Promise<Response>;

/** The generic adapter: one JSON POST to `MAIL_PROVIDER_URL`, the
 * message id as the idempotency key. Null when it is not set up, with
 * the reason in `why`. */
export function httpsMailTransport(env: Env, fetcher: Fetch = fetch):
{ transport: MailTransport | null; why: string } {
  const url = env.MAIL_PROVIDER_URL?.trim(), from = env.MAIL_FROM?.trim();
  if (!url) return { transport: null, why: "MAIL_PROVIDER_URL is not set" };
  if (!from) return { transport: null, why: "MAIL_FROM is not set" };
  let host: string;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") throw new Error("not https");
    host = u.host;
  } catch {
    return { transport: null, why: "MAIL_PROVIDER_URL is not an https "
      + "address" };
  }
  return { why: "", transport: { name: host, async send(m) {
    try {
      const res = await fetcher(url, { method: "POST",
        headers: { "content-type": "application/json",
          "idempotency-key": m.id },
        body: JSON.stringify({ from, to: m.to, subject: m.subject,
          html: m.html, text: m.text, id: m.id }),
        signal: AbortSignal.timeout(20_000) });
      if (!res.ok) return { ok: false, error: `provider answered ${
        res.status}` };
      const j = await res.json().catch(() => ({})) as Record<string,
        unknown>;
      const id = j["id"] ?? j["messageId"] ?? j["message_id"]
        ?? res.headers.get("x-message-id");
      return { ok: true, providerId: id ? String(id) : "accepted" };
    } catch (x) {
      return { ok: false, error: `no answer: ${String((x as Error)
        ?.message ?? x).slice(0, 120)}` };
    }
  } } };
}

/** The recorder (tests): keeps what it was given, sends nothing; `fail`
 * says how many sends fail first, `hold` delays each send. */
export function recorderTransport(o: { fail?: number;
  hold?: () => Promise<void> } = {}): MailTransport
& { sent: MailMessage[]; calls: number } {
  const r = { name: "recorder", sent: [] as MailMessage[], calls: 0,
    async send(m: MailMessage): Promise<MailResult> {
      r.calls += 1;
      if (o.hold) await o.hold();
      if (r.calls <= (o.fail ?? 0)) return { ok: false, error: "refused" };
      r.sent.push(m);
      return { ok: true, providerId: `rec-${r.sent.length}` };
    } };
  return r;
}
