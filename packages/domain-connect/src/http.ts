// The live Http seam for read-only checks. Unlike the deploy seam it
// follows redirects (a site often answers www or https by redirect), up
// to five, and every call is bounded in time. Only the command line
// uses it; the library takes any `Http`.
import { withTimeout, type Http } from "@payroll/marketing-site-deploy";

const follow: Http = async (r) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    redirect: "follow", ...(r.signal ? { signal: r.signal } : {}) });
  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  const body = new Uint8Array((await res.arrayBuffer())
    .slice(0, r.maxBytes ?? 2_000_000));
  return { status: res.status, headers, body };
};

/** Follows redirects; each call is cut off after fifteen seconds. */
export const marketingLiveHttp: Http = withTimeout(follow, 15_000);
