// The audit's only way to read the web: a visitor's GET or HEAD, one
// request a second to a host, robots.txt asked first for our agent,
// public addresses only (judged at every redirect hop), bytes capped.
// Nothing is sent but a read: no forms, no log-in, no purchase.
import { allowed as robotsAllowed, robotsFor, type Robots }
  from "../../site-look/src/audit-robots";
import { pace } from "../../web-read/src/pace";
import { judge } from "../../web-read/src/safe";
import { AGENT, MIN_GAP_MS, TOKEN } from "../../web-read/src/types";
import type { Got, Hop } from "./types";

const TEXTY = /text|json|xml|javascript|svg/;
const MAX_BYTES = 3 * 1024 * 1024;
const MAX_HOPS = 6;

export class Disallowed extends Error {}
export class RedirectLoop extends Error {}

export interface RobotsInfo { status: number; text: string | null;
  robots: Robots }

export interface FetchOptions { gapMs?: number; allowLocal?: boolean;
  timeoutMs?: number; upstream?: string }

export class Fetcher {
  requests = 0;
  private cache = new Map<string, Promise<RobotsInfo>>();
  constructor(private o: FetchOptions = {}) {}

  private gap(): number { return this.o.gapMs ?? MIN_GAP_MS; }

  /** robots.txt of an origin, asked once; 5xx or no answer means
   *  everything is off limits (RFC 9309), 4xx means all allowed. */
  robotsOf(origin: string): Promise<RobotsInfo> {
    let p = this.cache.get(origin);
    if (p === undefined) {
      p = this.rawGet(`${origin}/robots.txt`, "GET", 512 * 1024)
        .then((r): RobotsInfo => ({ status: r.status,
          text: r.status >= 200 && r.status < 300 ? r.body : null,
          robots: robotsFor(r.status, r.body) }),
        (e: Error): RobotsInfo => {
          // redirects without end count as no file (RFC 9309)
          const status = e instanceof RedirectLoop
            || e.message === "too many redirects" ? 404 : 0;
          return { status, text: null, robots: robotsFor(status, "") };
        });
      this.cache.set(origin, p);
    }
    return p;
  }

  private async mayRead(url: string): Promise<boolean> {
    const u = new URL(url);
    const r = await this.robotsOf(u.origin);
    return robotsAllowed(r.robots, TOKEN, u.pathname + u.search);
  }

  /** One address with its redirects. `obey` asks robots.txt first;
   *  files that name themselves (robots.txt, sitemaps) skip it. */
  async get(url: string, method: "GET" | "HEAD" = "GET", obey = true):
    Promise<Got> {
    if (obey && !await this.mayRead(url)) {
      throw new Disallowed("robots.txt disallows it for our agent");
    }
    return this.rawGet(url, method, MAX_BYTES, obey);
  }

  private async rawGet(url: string, method: "GET" | "HEAD", max: number,
    obey = false): Promise<Got> {
    const chain: Hop[] = [];
    let here = url;
    for (let hop = 0; hop < MAX_HOPS; hop++) {
      await judge(here, this.o.allowLocal === true);
      if (hop > 0 && obey && !await this.mayRead(here)) {
        throw new Disallowed("robots.txt disallows a redirect target");
      }
      await pace(new URL(here).hostname, this.gap());
      this.requests++;
      const res = await fetch(here, { method, redirect: "manual",
        signal: AbortSignal.timeout(this.o.timeoutMs ?? 20000),
        headers: { "user-agent": AGENT, accept: "text/html,*/*;q=0.5" } });
      chain.push({ url: here, status: res.status });
      const to = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && to) {
        await res.body?.cancel();
        const next = new URL(to, here).href;
        if (chain.some((h) => h.url === next)) {
          throw new RedirectLoop(`redirect loop: ${chain.map(
            (h) => h.url).join(" > ")} > ${next}`);
        }
        here = next;
        continue;
      }
      return await finish(url, here, res, chain, method, max);
    }
    throw new Error("too many redirects");
  }
}

async function finish(url: string, here: string, res: Response,
  chain: Hop[], method: string, max: number): Promise<Got> {
  const type = (res.headers.get("content-type") ?? "").toLowerCase();
  const headers = new Map<string, string>();
  res.headers.forEach((v, k) => headers.set(k, v));
  let body = "";
  let bytes = Number(headers.get("content-length") ?? 0) || 0;
  if (method === "GET" && (type === "" || TEXTY.test(type))) {
    const buf = await take(res, max);
    bytes = buf.length;
    body = decode(buf, type);
  } else await res.body?.cancel();
  return { url, finalUrl: here, status: res.status, chain, type, body,
    bytes, headers };
}

/** The text in the character set the page names, else UTF-8. */
function decode(buf: Buffer, type: string): string {
  const named = /charset=["']?([\w-]+)/i.exec(type)?.[1]
    ?? /<meta[^>]+charset=["']?([\w-]+)/i.exec(
      buf.subarray(0, 2048).toString("latin1"))?.[1];
  try { return new TextDecoder(named ?? "utf-8").decode(buf); }
  catch { return buf.toString("utf8"); } // a set we do not know
}

/** The body up to `max` bytes; the rest is not read. */
async function take(res: Response, max: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let n = 0;
  const reader = res.body?.getReader();
  while (reader && n <= max) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.length;
    chunks.push(Buffer.from(value));
  }
  if (reader && n > max) await reader.cancel();
  return Buffer.concat(chunks).subarray(0, max);
}
