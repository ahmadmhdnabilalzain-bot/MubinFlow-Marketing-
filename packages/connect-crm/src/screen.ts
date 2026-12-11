// Fake-lead filter. Each lead gets a score (0 to 100) and reasons in
// words before it reaches a client. A lead at or over the threshold is
// HELD and listed for the client, never dropped. Nothing here looks at
// the browser or device: only what the lead itself and its history say.
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { nameFault } from "./names";
import { phoneFindings } from "./phone";

// Domain list: `disposable-email-domains` (MIT, as its package states).
const req = createRequire(import.meta.url);
const DISPOSABLE = new Set<string>(req("disposable-email-domains"));

export type ScreenInput = {
  email: string; phone?: string | undefined;
  firstName?: string | undefined; lastName?: string | undefined;
  /** ISO country the lead should be in, if the host knows it. */
  country?: string | undefined;
  /** Milliseconds between the form opening and sending, if measured. */
  formMs?: number | undefined;
  /** When it arrived (ms); the host's clock. */
  at: number;
};
export type Verdict = {
  score: number; held: boolean; reasons: string[];
};
export const HOLD_AT = 50;
const DAY = 86_400_000;

/** Earlier sightings, kept as hashes: never the email or number. */
export interface Seen { note(key: string, at: number): number }
export function memorySeen(): Seen {
  const m = new Map<string, number[]>();
  return { note(key, at) {
    const prior = (m.get(key) ?? []).filter((t) => at - t < DAY);
    m.set(key, [...prior, at]);
    return prior.length;
  } };
}
const hash = (s: string) => createHash("sha256").update(s).digest("hex");

type Finding = { points: number; reason: string };

function emailFindings(email: string): Finding[] {
  const dom = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  return DISPOSABLE.has(dom) ? [{ points: 60,
    reason: `disposable email domain ${dom}` }] : [];
}

function nameFindings(i: ScreenInput): Finding[] {
  const out: Finding[] = [];
  const last = nameFault(i.lastName);
  if (last) out.push({ points: 30, reason: `last name: ${last}` });
  if (i.firstName !== undefined) {
    const first = nameFault(i.firstName);
    if (first) out.push({ points: 20, reason: `first name: ${first}` });
  }
  return out;
}

function speedFindings(ms: number | undefined): Finding[] {
  if (ms === undefined) return [];
  if (ms < 2000) return [{ points: 40,
    reason: `form sent in ${ms} ms, faster than a person types` }];
  if (ms < 4000) return [{ points: 20,
    reason: `form sent in ${ms} ms, quicker than usual` }];
  return [];
}

function repeatFindings(i: ScreenInput, client: string,
  seen: Seen): Finding[] {
  const out: Finding[] = [];
  const e = seen.note(`${client}\ne\n${hash(i.email.toLowerCase())}`, i.at);
  if (e > 0) out.push({ points: e > 2 ? 50 : 30,
    reason: `same email sent ${e + 1} times in a day` });
  if (i.phone) {
    const p = seen.note(`${client}\np\n${hash(i.phone)}`, i.at);
    if (p > 0) out.push({ points: p > 2 ? 40 : 20,
      reason: `same phone sent ${p + 1} times in a day` });
  }
  return out;
}

/** Score one lead. `client` keeps one client's history apart. */
export function screen(client: string, i: ScreenInput, seen: Seen):
  Verdict {
  const fs = [...emailFindings(i.email), ...phoneFindings(i.phone, i.country),
    ...nameFindings(i), ...speedFindings(i.formMs),
    ...repeatFindings(i, client, seen)];
  const score = Math.min(100, fs.reduce((s, f) => s + f.points, 0));
  return { score, held: score >= HOLD_AT, reasons: fs.map((f) => f.reason) };
}
