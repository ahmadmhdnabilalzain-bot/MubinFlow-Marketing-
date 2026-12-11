// Checks a signed finished-job callback. Written from the Standard
// Webhooks scheme (https://www.standardwebhooks.com/, the rules the
// repository study B1 cites, read 2026-12-10): headers `webhook-id`,
// `webhook-timestamp` (seconds) and `webhook-signature` (space
// separated `v1,<base64>` entries); the signed text is
// `<id>.<timestamp>.<raw body>`, HMAC-SHA256 with the secret (base64,
// after an optional `whsec_` prefix). Not known from a Higgsfield
// page: that its callbacks follow this scheme, so the receiver keeps
// the scheme as a setting and refuses anything it cannot verify.
import { createHmac, timingSafeEqual } from "node:crypto";

/** Seconds a timestamp may differ from now: the scheme's usual five
 * minutes. */
export const HOOK_TOLERANCE_SECONDS = 300;

export type HookHeaders = Record<string, string | undefined>;
export type Verdict =
  | { ok: true; id: string }
  | { ok: false; reason: "missing" | "stale" | "signature" | "secret" };

const header = (h: HookHeaders, name: string) => {
  const k = Object.keys(h).find((x) => x.toLowerCase() === name);
  return k ? h[k] : undefined;
};

const secretBytes = (s: string): Buffer | null => {
  const raw = s.startsWith("whsec_") ? s.slice(6) : s;
  const b = Buffer.from(raw, "base64");
  return b.length > 0 ? b : null;
};

/** The signature header value a sender would make; used by tests. */
export function signHook(secret: string, id: string, ts: number,
  body: string): string {
  const key = secretBytes(secret);
  if (!key) throw new Error("the signing secret is empty");
  return "v1," + createHmac("sha256", key)
    .update(`${id}.${ts}.${body}`).digest("base64");
}

/** Verifies the raw body; never throws, never says which part of a
 * signature was wrong. */
export function verifyHook(secret: string, headers: HookHeaders,
  rawBody: string, nowSeconds: number,
  tolerance = HOOK_TOLERANCE_SECONDS): Verdict {
  const key = secretBytes(secret);
  if (!key) return { ok: false, reason: "secret" };
  const id = header(headers, "webhook-id");
  const stamp = header(headers, "webhook-timestamp");
  const sigs = header(headers, "webhook-signature");
  const ts = Number(stamp);
  if (!id || !sigs || !stamp || !Number.isFinite(ts)) {
    return { ok: false, reason: "missing" };
  }
  if (Math.abs(nowSeconds - ts) > tolerance) {
    return { ok: false, reason: "stale" };
  }
  const want = createHmac("sha256", key)
    .update(`${id}.${ts}.${rawBody}`).digest();
  for (const part of sigs.split(" ")) {
    const [ver, b64] = part.split(",");
    if (ver !== "v1" || !b64) continue;
    const got = Buffer.from(b64, "base64");
    if (got.length === want.length && timingSafeEqual(got, want)) {
      return { ok: true, id };
    }
  }
  return { ok: false, reason: "signature" };
}
