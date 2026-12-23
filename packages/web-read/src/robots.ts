// robots.txt of a host: asked once a run, obeyed by crawl and map.
// The rules are parsed by the look package's reader (RFC 9309).
import { parseRobots, robotsAllowed } from "@payroll/marketing-site-look";
import { safeFetch, type SafeOptions } from "./safe";
import { TOKEN } from "./types";

type Robots = ReturnType<typeof parseRobots>;
const seen = new Map<string, Promise<Robots>>();

/** The parsed robots.txt of an origin; no file means all allowed. */
export function robotsOf(origin: string, o: SafeOptions):
  Promise<Robots> {
  let p = seen.get(origin);
  if (p === undefined) {
    p = safeFetch(`${origin}/robots.txt`,
      { ...o, maxBytes: 512 * 1024, accept: "text/plain" })
      .then((r) => {
        if (r.status >= 500) return parseRobots("User-agent: *\n"
          + "Disallow: /");
        return parseRobots(r.status < 300 ? r.body.toString("utf8") : "");
      }).catch(() => {
        // not remembered: one failed fetch does not open the site
        seen.delete(origin);
        return parseRobots("");
      });
    seen.set(origin, p);
  }
  return p;
}

/** Whether our token may read the page; the sitemaps it names. */
export async function robotsCheck(url: string, o: SafeOptions) {
  const u = new URL(url);
  const r = await robotsOf(u.origin, o);
  return { ok: robotsAllowed(r, TOKEN, u.pathname + u.search),
    sitemaps: r.sitemaps };
}

/** Forgets what was asked (tests). */
export function forgetRobots(): void { seen.clear(); }
