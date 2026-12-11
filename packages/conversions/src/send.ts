// Send one event to each platform it may go to. The HTTP seam is
// passed in: tests give recorded answers, so nothing is sent in tests.
import { Consent, decide, type Platform } from "./consent";
import { ConversionEvent, check } from "./event";
import { metaRequest, META_MAX_AGE_S } from "./meta";
import { ga4Request, GA4_MAX_AGE_S } from "./ga4";

export type Http = (r: {
  url: string; body: unknown;
}) => Promise<{ status: number; json: unknown }>;

export type Config = {
  meta?: { pixelId: string; accessToken: string; testCode?: string };
  ga4?: { measurementId: string; apiSecret: string };
};

export type Outcome =
  | { platform: Platform; status: "sent"; http: number }
  | { platform: Platform; status: "skipped"; reason: string }
  | { platform: Platform; status: "failed"; http: number; error: string };

const skip = (platform: Platform, reason: string): Outcome =>
  ({ platform, status: "skipped", reason });

function gate(
  p: Platform, e: ConversionEvent, consent: unknown, now: number,
): string | null {
  const d = decide(consent, p);
  if (!d.ok) return d.reason;
  const bad = check(e);
  if (bad.length) return bad.join("; ");
  const max = p === "meta" ? META_MAX_AGE_S : GA4_MAX_AGE_S;
  if (now - e.time > max) return "event too old for this platform";
  if (e.time - now > 300) return "event time is in the future";
  if (p === "ga4" && !e.signals.gaClientId) return "no GA client id";
  return null;
}

async function post(
  p: Platform, http: Http, r: { url: string; body: unknown },
): Promise<Outcome> {
  try {
    const res = await http(r);
    if (res.status >= 200 && res.status < 300) {
      return { platform: p, status: "sent", http: res.status };
    }
    return {
      platform: p, status: "failed", http: res.status,
      error: `platform answered ${res.status}`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "send failed";
    return { platform: p, status: "failed", http: 0, error: msg };
  }
}

export async function sendConversion(
  input: unknown, consent: unknown, cfg: Config, http: Http,
  now: number = Math.floor(Date.now() / 1000),
): Promise<Outcome[]> {
  const e = ConversionEvent.parse(input);
  const out: Outcome[] = [];
  const c = Consent.safeParse(consent);
  const targets: Platform[] = [];
  if (cfg.meta) targets.push("meta");
  if (cfg.ga4) targets.push("ga4");
  for (const p of targets) {
    const why = gate(p, e, consent, now);
    if (why || !c.success) { out.push(skip(p, why ?? "consent")); continue; }
    if (p === "meta" && cfg.meta) {
      const r = metaRequest([e], c.data, cfg.meta);
      out.push(await post(p, http, {
        url: r.url, body: { ...r.body, access_token: cfg.meta.accessToken },
      }));
    } else if (cfg.ga4) {
      out.push(await post(p, http, ga4Request(e, c.data, cfg.ga4)));
    }
  }
  return out;
}
