// Do the records resolve as expected, and does the site answer over
// HTTPS on the client's own domain. The check is read-only. With the
// built pages' bytes it is the site-deploy live check (each page served
// as built); without them it asks only that each path answers 200.
import {
  liveCheck, recordProblems, type Http,
} from "@payroll/marketing-site-deploy";
import type { Lookup } from "./doh";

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
    const r = await liveCheck(http, { domain: e.domain, version: 1, at,
      pages: e.pages.map((p) => ({ path: p.path,
        bytes: p.bytes as Uint8Array })) });
    // this screen also says whether the client's records are made
    const dns = await dnsRead(lk, e);
    return { domain: e.domain, at, mode: "as-built", https: r.https,
      found: dns.found, ...(dns.error ? { dnsError: dns.error } : {}),
      dnsPointsAtHost: dns.problems.length === 0,
      passed: r.passed && dns.problems.length === 0,
      pages: r.pages.map((p) => ({ path: p.path, status: p.status })),
      problems: [...r.problems, ...dns.problems] };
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
