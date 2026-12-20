// The live check runs by itself (LEDGER 4qz): no person runs it and no
// screen confirms it. It fetches the client's domain over HTTPS,
// compares each built page with the delivered build, files the result
// as the system's own, retries on a schedule while the site is not yet
// live, and tells the client once, in English and Arabic, when it is.
import type { Http } from "./http";
import type { Resolver } from "./resolve-check";
import { marketingCheckLiveAndFile, type FileLiveInput }
  from "./live-file";

const MIN = 60_000;
/** Waits before each retry; after the last, the check stops and the
 * client is told what is still missing. */
export const LIVE_RETRY_MS: readonly number[] = [
  10 * MIN, 30 * MIN, 120 * MIN, 360 * MIN, 1440 * MIN, 1440 * MIN,
  2880 * MIN, 2880 * MIN, 4320 * MIN, 4320 * MIN,
];

/** The wait before attempt `n` (the first run is attempt 0), or null
 * once the schedule is spent. */
export function liveRetryIn(n: number): number | null {
  return LIVE_RETRY_MS[n] ?? null;
}

export type LiveNotice = { kind: "live" | "waiting"; en: string;
  ar: string };

/** The plain message to the client, in both languages. */
export function liveNotice(
  kind: LiveNotice["kind"], domain: string,
): LiveNotice {
  return kind === "live"
    ? { kind, en: `Your website is live at ${domain}.`,
      ar: `موقعك الإلكتروني متاح الآن على ${domain}.` }
    : { kind, en: `We are still waiting for ${domain} to point at your `
      + "site. We keep checking and will tell you when it is live.",
    ar: `ما زلنا ننتظر أن يشير ${domain} إلى موقعك. نواصل الفحص وسنخبرك `
      + "عند ظهوره." };
}

export type AutoLiveDeps = { http: Http; resolver: Resolver;
  /** Tells the client; called once, when the site is first live. */
  tell: (n: LiveNotice) => Promise<void> };

type Env = Parameters<typeof marketingCheckLiveAndFile>[0];

/** One run of the automatic check. `attempt` counts the earlier runs.
 * Returns what to do next: nothing when live, a wait when not yet. */
export async function runAutoLiveCheck(
  env: Env, client: string, i: FileLiveInput, deps: AutoLiveDeps,
  attempt = 0,
) {
  const r = await marketingCheckLiveAndFile(env, client,
    { kind: "system", id: "live-check" }, deps, i);
  if (!r.filed.ok) return { ok: false as const, code: r.filed.code,
    retryInMs: liveRetryIn(attempt) };
  if (r.result.passed) {
    await deps.tell(liveNotice("live", i.domain));
    return { ok: true as const, passed: true as const, retryInMs: null };
  }
  const retryInMs = liveRetryIn(attempt);
  if (retryInMs === null) await deps.tell(liveNotice("waiting", i.domain));
  return { ok: true as const, passed: false as const, retryInMs,
    problems: r.result.problems };
}
