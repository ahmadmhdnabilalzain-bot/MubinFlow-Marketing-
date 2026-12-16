// After the grant (LEDGER 4mb): do the records resolve as expected and
// does the site answer over HTTPS on the client's own domain; then the
// grant is ended, or left to expire. The check is read-only. With the
// built pages' bytes it is the site-deploy live check (each page served
// as built); without them it asks only that each path answers 200.
import type { MarketingHostGrant } from "@payroll/contract";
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
  passed: boolean; problems: string[];
};
export type Closing = {
  check: SiteCheck; grant: MarketingHostGrant;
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

async function dnsProblems(lk: Lookup, e: SiteExpect): Promise<string[]> {
  try {
    return await recordProblems(lk, [{ name: e.domain, ...e.pointsAt }]);
  } catch (err) {
    return [`DNS could not be read: ${(err as Error).message}`];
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
    return { domain: e.domain, at, mode: "as-built", https: r.https,
      dnsPointsAtHost: r.dnsPointsAtHost, passed: r.passed,
      pages: r.pages.map((p) => ({ path: p.path, status: p.status })),
      problems: r.problems };
  }
  const pages = [];
  for (const p of e.pages) {
    pages.push({ path: p.path,
      status: await status(http, `https://${e.domain}${p.path}`) });
  }
  const dns = await dnsProblems(lk, e);
  const problems = [...dns];
  const https = pages.length > 0 && pages.every((p) => p.status === 200);
  if (!https) problems.push("HTTPS did not answer 200 on every path");
  return { domain: e.domain, at, mode: "answers-only", https, pages,
    dnsPointsAtHost: dns.length === 0,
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
  return { check, grant: ended, clientAdvice: advice };
}
