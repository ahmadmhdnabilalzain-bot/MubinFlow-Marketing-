// After the grant (LEDGER 4mb): do the records resolve as expected and
// does the site answer over HTTPS on the client's own domain; then the
// grant is ended, or left to expire. The check is read-only. With the
// built pages' bytes it is the site-deploy live check (each page served
// as built); without them it asks only that each path answers 200.
import type { MarketingHostGrant } from "@payroll/contract";
import {
  marketingStepAgent, type MarketingStepAgent,
} from "@payroll/marketing/marketing";
import {
  liveCheck, recordProblems, type Http,
} from "@payroll/marketing-site-deploy";
import type { Lookup } from "./doh";
import { marketingGrantState, marketingRevoke } from "./grant";

export type SiteExpect = {
  domain: string; pointsAt: { type: "A" | "CNAME"; content: string };
  /** Paths to ask for; `bytes` is the built page, when it is known. */
  pages: { path: string; bytes?: Uint8Array }[];
};
export type SiteCheck = {
  domain: string; at: string; mode: "as-built" | "answers-only";
  https: boolean; dnsPointsAtHost: boolean;
  pages: { path: string; status: number }[];
  /** What DNS answered for the expected record type. */
  found: string[];
  /** Set when DNS could not be read at all. */
  dnsError?: string;
  passed: boolean; problems: string[];
};
export type Closing = {
  check: SiteCheck; grant: MarketingHostGrant;
  /** The agent that ends the grant (or leaves it to expire). */
  closedBy: MarketingStepAgent;
  /** What is left for the client to do at their provider. */
  clientAdvice: string[];
};

const ADVICE: Record<string, string> = {
  "domain-connect": "Nothing is held: the provider applied the template "
    + "once and gave us no standing access.",
  oauth: "Remove our app in your provider's connected-apps page.",
  "scoped-token": "Delete the API token in your provider's token page.",
  "delegate-invite": "Remove our invite in your provider's sharing page.",
  "manual-steps": "Nothing is held: you made the change yourself.",
};

async function status(http: Http, url: string): Promise<number> {
  try { return (await http({ method: "GET", url, headers: {} })).status; }
  catch { return 0; }
}

async function dnsRead(lk: Lookup, e: SiteExpect) {
  try {
    const problems = await recordProblems(lk,
      [{ name: e.domain, ...e.pointsAt }]);
    const found = e.pointsAt.type === "A" ? await lk.a(e.domain)
      : await lk.cname(e.domain);
    return { problems, found, error: undefined };
  } catch (err) {
    const error = (err as Error).message;
    return { problems: [`DNS could not be read: ${error}`],
      found: [] as string[], error };
  }
}

/** The read-only check of the live site on the client's domain. */
export async function marketingSiteCheck(
  e: SiteExpect, http: Http, lk: Lookup, now: Date,
): Promise<SiteCheck> {
  const at = now.toISOString();
  const built = e.pages.length > 0 && e.pages.every((p) => p.bytes);
  if (built) {
    const r = await liveCheck(http, lk, { domain: e.domain,
      pointsAt: e.pointsAt, version: 1, at, pages: e.pages
        .map((p) => ({ path: p.path, bytes: p.bytes as Uint8Array })) });
    const dns = await dnsRead(lk, e);
    return { domain: e.domain, at, mode: "as-built", https: r.https,
      found: dns.found, ...(dns.error ? { dnsError: dns.error } : {}),
      dnsPointsAtHost: r.dnsPointsAtHost, passed: r.passed,
      pages: r.pages.map((p) => ({ path: p.path, status: p.status })),
      problems: r.problems };
  }
  const pages = [];
  for (const p of e.pages) {
    pages.push({ path: p.path,
      status: await status(http, `https://${e.domain}${p.path}`) });
  }
  const dns = await dnsRead(lk, e);
  const problems = [...dns.problems];
  const https = pages.length > 0 && pages.every((p) => p.status === 200);
  if (!https) problems.push("HTTPS did not answer 200 on every path");
  return { domain: e.domain, at, mode: "answers-only", https, pages,
    dnsPointsAtHost: dns.problems.length === 0, found: dns.found,
    ...(dns.error ? { dnsError: dns.error } : {}),
    passed: https && problems.length === 0, problems };
}

/** Runs the check; ends the grant only when the check passed. */
export async function marketingCloseGrant(
  g: MarketingHostGrant, e: SiteExpect, http: Http, lk: Lookup,
  now: Date,
): Promise<Closing> {
  const check = await marketingSiteCheck(e, http, lk, now);
  const open = marketingGrantState(g, now) === "active";
  const ended = check.passed && open ? marketingRevoke(g, now) : g;
  const advice = [ADVICE[g.method] as string];
  if (!check.passed) advice.push("The check failed: the grant stays "
    + "until the problems are fixed or it expires.");
  return { check, grant: ended, clientAdvice: advice,
    closedBy: marketingStepAgent("grant-close") };
}
