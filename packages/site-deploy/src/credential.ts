// The only place a host secret is opened. It is opened for one call,
// handed to an adapter inside this module, and dropped. The agent
// code that calls `withHost` never sees the value; every message that
// leaves is scrubbed of it and of its base64 forms.
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";
import { type Answer, refuse } from "./answer";
import { HostError, WHY, type HostAdapter, type HostCode } from "./adapter";
import { cloudflareAdapter } from "./adapters/cloudflare";
import { cpanelAdapter } from "./adapters/cpanel";
import { netlifyAdapter } from "./adapters/netlify";
import { sftpAdapter, type SftpFactory } from "./adapters/sftp";
import { vercelAdapter } from "./adapters/vercel";
import { wordpressAdapter } from "./adapters/wordpress";
import { HOST_PURPOSE, type HostType } from "./hosts";
import type { Http } from "./http";

export type DeployOptions = {
  secrets: MarketingSecrets;
  /** Must cover the purpose `site-host`. */
  adapter: MarketingAdapterCapability;
  http: Http;
  /** The host's SFTP client factory; none means no SFTP route. */
  sftp?: SftpFactory;
  /** Login for the staging copy; not host access. */
  review: { user: string; pass: string };
  /** How a release is waited for; a timer when not given. */
  sleep?: (ms: number) => Promise<void>;
};

export type HostRef = {
  client: string; ref: string; type: HostType;
  facts: Record<string, string>;
};

const NEXT: Record<HostCode, "retry" | "second-route" | "triage"
  | "client"> = {
  "token-rejected": "client", "scope-too-narrow": "client",
  "not-found": "client", "rate-limited": "retry",
  "host-error": "retry", "bad-answer": "triage",
  "refused-by-host": "second-route", "rolled-back": "triage",
  "not-restored": "triage", "no-earlier-version": "triage",
  "host-too-old": "client", "theirs-live": "triage",
  "locked": "triage", "too-far-back": "triage",
};

/** Removes the secret and its base64 forms from a message. */
export function scrub(msg: string, secret: string): string {
  let out = msg;
  const forms = [secret, Buffer.from(secret).toString("base64"),
    Buffer.from(`:${secret}`).toString("base64")];
  for (const f of forms) if (f.length > 3) out = out.split(f).join("[key]");
  return out;
}

function build(o: DeployOptions, h: HostRef, secret: string): HostAdapter {
  const base = { facts: h.facts, secret, http: o.http,
    ...(o.sleep ? { sleep: o.sleep } : {}) };
  switch (h.type) {
    case "cpanel": return cpanelAdapter({ ...base, review: o.review });
    case "wordpress": return wordpressAdapter(base);
    case "vercel": return vercelAdapter(base);
    case "netlify": return netlifyAdapter(base);
    case "cloudflare": return cloudflareAdapter(base);
    case "sftp": {
      if (!o.sftp) throw new HostError("refused-by-host",
        "no SFTP client is connected on this host");
      return sftpAdapter({ ...base, connect: o.sftp, review: o.review });
    }
  }
}

/** Opens the sealed access, runs `fn` with an adapter, and answers.
 * A failure is a refusal that names the next step, never a throw. */
export async function withHost<T extends object>(
  o: DeployOptions, h: HostRef, fn: (a: HostAdapter) => Promise<T>,
): Promise<Answer<T>> {
  const opened = await o.secrets.open(h.client, h.ref, o.adapter);
  if (!opened.ok) {
    return refuse("not-connected", `the host access ${h.ref} is not `
      + "available: ask the client to submit the secure form again",
    "client");
  }
  const secret = opened.value;
  try {
    return { ok: true, ...(await fn(build(o, h, secret))) };
  } catch (e) {
    if (e instanceof HostError) {
      return { ...refuse(e.code, `${WHY[e.code]}. ${
        scrub(e.message, secret)}`, NEXT[e.code]),
      ...(e.files ? { files: e.files.map((f) => scrub(f, secret)) } : {}) };
    }
    const m = e instanceof Error ? e.message : "unknown fault";
    return refuse("host-error", scrub(m, secret), "retry");
  }
}

const API = "https://api.cloudflare.com/client/v4/";

/** The host's API with the token added inside this module: the caller
 * makes calls and never sees it. A call that brings its own short-lived
 * token (an upload) keeps it. */
export const authorised = (http: Http, secret: string): Http => (r) =>
  http(r.url.startsWith(API) && !r.headers["authorization"]?.slice(7)
    ? { ...r, headers: { ...r.headers,
      authorization: `Bearer ${secret}` } } : r);

/** As `withHost`, for work on a Cloudflare account beyond the adapter. */
export async function withAccount<T extends object>(
  o: DeployOptions, h: HostRef,
  fn: (http: Http, adapter: HostAdapter) => Promise<T>,
): Promise<Answer<T>> {
  const opened = await o.secrets.open(h.client, h.ref, o.adapter);
  const secret = opened.ok ? opened.value : "";
  return withHost(o, h, (a) => fn(authorised(o.http, secret), a));
}

export { HOST_PURPOSE };
