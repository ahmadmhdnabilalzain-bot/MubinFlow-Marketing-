// Tries counted per key in a sliding window, held in this process.
// Shared by the web sign-in and the API, so the two ways in cannot
// differ. The table is bounded: expired keys go first, then the
// oldest, so a flood of made-up addresses cannot fill the memory.
type Slot = { hits: Map<string, { at: number[]; ms: number }> };
const g = globalThis as unknown as { __mubinRate?: Slot };
const slot = (): Slot => (g.__mubinRate ??= { hits: new Map() });
export const MAX_KEYS = 20_000;

function trim(now: number) {
  const { hits } = slot();
  for (const [k, v] of hits) {
    if (v.at.every((t) => t <= now - v.ms)) hits.delete(k);
  }
  for (const k of hits.keys()) {
    if (hits.size <= MAX_KEYS) break;
    hits.delete(k);
  }
}

/** 0 when `key` has made fewer than `max` tries in `ms` (this one is
 * counted), else the seconds until it may try again. */
export function wait(key: string, max: number, ms: number,
  now = Date.now()): number {
  const { hits } = slot();
  const h = (hits.get(key)?.at ?? []).filter((t) => t > now - ms);
  hits.delete(key);
  if (h.length >= max) {
    hits.set(key, { at: h, ms });
    return Math.max(1, Math.ceil((h[h.length - max]! + ms - now) / 1000));
  }
  hits.set(key, { at: [...h, now], ms });
  if (hits.size > MAX_KEYS) trim(now);
  return 0;
}

/** True while `key` has made fewer than `max` tries in `ms`. */
export const allow = (key: string, max: number, ms: number,
  now = Date.now()): boolean => wait(key, max, ms, now) === 0;

/** How many keys are held (tests only). */
export const keysHeld = () => slot().hits.size;

/** Forgets the tries counted so far (tests only). */
export const forgetTries = () => slot().hits.clear();

/** The caller's address as the nearest trusted proxy saw it: the
 * entry `hops` from the right of x-forwarded-for (one proxy by
 * default; MARKETING_TRUSTED_HOPS names more). Entries the caller
 * wrote itself stand to the left and are never read. */
export function clientIp(h: { get(n: string): string | null },
  env: Record<string, string | undefined> = process.env): string {
  const hops = Math.max(1, Number(env.MARKETING_TRUSTED_HOPS) || 1);
  const parts = (h.get("x-forwarded-for") ?? "").split(",")
    .map((p) => p.trim()).filter(Boolean);
  return parts[Math.max(0, parts.length - hops)] ?? "local";
}
