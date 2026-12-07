// The notifier port: where a raised alert goes. A scripted one for
// tests and a webhook adapter. The operator's own endpoint is not a
// provider's service, so there is no provider page to cite: the
// adapter sends one JSON POST, and takes the address and the key only
// from the host's named secrets. The key goes in the `Authorization`
// header after the word `Bearer`, never in the address.
import type { Alert } from "./alerts";

export type SendAnswer =
  | { ok: true }
  | { ok: false; refused: boolean; reason: string };

export interface Notifier {
  name: string;
  send(a: Alert): Promise<SendAnswer>;
}

/** Records what it was given; can be told to fail. */
export function scriptedNotifier(name = "scripted", fail = 0):
  Notifier & { sent: Alert[] } {
  let left = fail;
  const sent: Alert[] = [];
  return { name, sent, async send(a) {
    if (left > 0) { left -= 1;
      return { ok: false, refused: false, reason: "scripted failure" }; }
    sent.push(structuredClone(a));
    return { ok: true };
  } };
}

/** Reads a secret by the name the host chose; null when none. */
export type NamedSecrets = (name: string) => Promise<string | null>;

export type HttpSeam = (r: { method: "POST"; url: string;
  headers: Record<string, string>; body: string; signal: AbortSignal }) =>
  Promise<{ status: number }>;

export type WebhookOptions = {
  secrets: NamedSecrets; http: HttpSeam;
  /** Secret names; defaults below. */
  urlName?: string; keyName?: string; timeoutMs?: number;
};

export const WEBHOOK_URL_SECRET = "watch-webhook-url";
export const WEBHOOK_KEY_SECRET = "watch-webhook-key";

export function webhookNotifier(o: WebhookOptions): Notifier {
  const urlName = o.urlName ?? WEBHOOK_URL_SECRET;
  const keyName = o.keyName ?? WEBHOOK_KEY_SECRET;
  return { name: "webhook", async send(a) {
    const url = await o.secrets(urlName);
    if (!url) return { ok: false, refused: true,
      reason: `not-connected: the secret "${urlName}" is missing` };
    const key = await o.secrets(keyName);
    const headers: Record<string, string> = {
      "content-type": "application/json" };
    if (key) headers.authorization = `Bearer ${key}`;
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), o.timeoutMs ?? 10_000);
    try {
      const r = await o.http({ method: "POST", url, headers, signal:
        ctl.signal, body: JSON.stringify({ id: a.id, rule: a.rule,
          severity: a.severity, subject: a.subject, client: a.client,
          message: a.message, raisedAt: a.raisedAt }) });
      return r.status >= 200 && r.status < 300 ? { ok: true }
        : { ok: false, refused: false,
          reason: `the endpoint answered ${r.status}` };
    } catch {
      return { ok: false, refused: false,
        reason: "the endpoint could not be reached" };
    } finally { clearTimeout(t); }
  } };
}
