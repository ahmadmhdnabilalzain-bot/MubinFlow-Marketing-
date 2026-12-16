// Opens the sealed DNS access for one call, as `withHost` does for a
// file host: the secret is handed to a DNS provider and dropped, every
// message is scrubbed of it, and a failure is a refusal with a next
// step, never a throw.
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";
import { type Answer, refuse } from "./answer";
import { HostError, WHY } from "./adapter";
import { cloudflareDns } from "./cloudflare-dns";
import { scrub } from "./credential";
import type { DnsProvider } from "./dns";
import { godaddyDns } from "./godaddy-dns";
import type { Http } from "./http";

export type DnsAccess = {
  secrets: MarketingSecrets; adapter: MarketingAdapterCapability;
  http: Http;
};

export async function withDns<T extends object>(
  o: DnsAccess, ref: { client: string; ref: string;
    provider: "cloudflare" | "godaddy" },
  fn: (p: DnsProvider) => Promise<T>,
): Promise<Answer<T>> {
  const opened = await o.secrets.open(ref.client, ref.ref, o.adapter);
  if (!opened.ok) {
    return refuse("not-connected", "the DNS access is not available: "
      + "ask the client to submit the secure form again", "client");
  }
  const secret = opened.value;
  const p = ref.provider === "godaddy" ? godaddyDns(o.http, secret)
    : cloudflareDns(o.http, secret);
  try {
    return { ok: true, ...(await fn(p)) };
  } catch (e) {
    if (e instanceof HostError) {
      return refuse(e.code, `${WHY[e.code]}. ${scrub(e.message, secret)}`,
        e.code === "rate-limited" || e.code === "host-error"
          ? "retry" : "second-route");
    }
    const m = e instanceof Error ? e.message : "unknown fault";
    return refuse("host-error", scrub(m, secret), "retry");
  }
}
