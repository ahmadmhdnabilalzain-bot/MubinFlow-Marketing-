// The live fetcher: web-read's safe fetch (public addresses only, one
// request a second to a host) with robots.txt asked before each page.
import { robotsCheck, safeFetch } from "@payroll/marketing-web-read";
import type { Fetcher, Got } from "./types";

export type LiveOptions = { allowLocal?: boolean; gapMs?: number };

export function liveFetcher(o: LiveOptions = {}): Fetcher {
  const so = { ...(o.allowLocal ? { allowLocal: true } : {}),
    ...(o.gapMs !== undefined ? { gapMs: o.gapMs } : {}) };
  return {
    async get(url: string): Promise<Got | null> {
      try {
        const r = await robotsCheck(url, so);
        if (!r.ok) return null;
        const f = await safeFetch(url, { ...so,
          accept: "text/html,application/json,*/*;q=0.5",
          maxBytes: 8 * 1024 * 1024 });
        return { status: f.status, finalUrl: f.finalUrl, type: f.type,
          body: f.body.toString("utf8") };
      } catch { return null; }
    },
  };
}

/** Parses JSON, or null when the text is not JSON. */
export function json(g: Got | null): unknown {
  if (g === null || g.status >= 300) return null;
  try { return JSON.parse(g.body); } catch { return null; }
}
