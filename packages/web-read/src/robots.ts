// robots.txt of a host: asked once a run, obeyed by crawl and map.
// What an answer means is the look package's one rule (RFC 9309).
import { parseRobots, readStatus, robotsAllowed, robotsFor }
  from "@payroll/marketing-site-look";
import { Refusal, safeFetch, TooManyRedirects, type SafeOptions }
  from "./safe";
import { TOKEN } from "./types";

type Read = { robots: ReturnType<typeof parseRobots>;
  unreachable: boolean };
const seen = new Map<string, Promise<Read>>();

function answer(status: number, text: string): Read {
  return { robots: robotsFor(status, text), unreachable:
    readStatus(status) === "unreachable-all-disallowed" };
}

/** The robots.txt of an origin; no file means all allowed, no answer
 * or a server fault means nothing is, and is asked again next time. */
export function robotsOf(origin: string, o: SafeOptions):
  Promise<Read> {
  let p = seen.get(origin);
  if (p === undefined) {
    p = safeFetch(`${origin}/robots.txt`,
      { ...o, maxBytes: 512 * 1024, accept: "text/plain" })
      .then((r) => {
        const got = answer(r.status, r.body.toString("utf8"));
        if (got.unreachable) seen.delete(origin);
        return got;
      }).catch((e: unknown) => {
        // more than five redirects counts as no file (RFC 9309)
        if (e instanceof TooManyRedirects) return answer(404, "");
        seen.delete(origin);
        // the guard's own refusal keeps its own reason
        if (e instanceof Refusal) throw e;
        return answer(0, "");
      });
    seen.set(origin, p);
  }
  return p;
}

/** Whether our token may read the page; the sitemaps it names. */
export async function robotsCheck(url: string, o: SafeOptions) {
  const u = new URL(url);
  const { robots, unreachable } = await robotsOf(u.origin, o);
  return { ok: robotsAllowed(robots, TOKEN, u.pathname + u.search),
    unreachable, sitemaps: robots.sitemaps };
}

/** Forgets what was asked (tests). */
export function forgetRobots(): void { seen.clear(); }
