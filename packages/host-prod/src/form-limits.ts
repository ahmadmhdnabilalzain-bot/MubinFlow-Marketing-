// Who is sending (form-receiver.ts): the address our own proxy saw, one
// IPv6 /64 counted as one source, and the quick limit of each minute.
export const PER_MINUTE = 5;
const MOST = 10_000;
const seen = new Map<string, number[]>();

/** One IPv4 address, or the /64 an IPv6 address stands in. */
export function sourceOf(ip: string): string {
  const v4 = /(\d{1,3}(?:\.\d{1,3}){3})$/.exec(ip)?.[1];
  if (!ip.includes(":")) return ip;
  if (v4 && /^(0*:)*:?ffff:/i.test(ip)) return v4;
  const [head = "", tail] = ip.split("%")[0]!.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const gap = tail === undefined ? 0
    : Math.max(0, 8 - left.length - right.length);
  return [...left, ...Array<string>(gap).fill("0"), ...right].slice(0, 4)
    .map((g) => (parseInt(g, 16) || 0).toString(16)).join(":") + "::/64";
}

/** The caller's address as our own proxy saw it: the entry it added, at
 * the right (MARKETING_TRUSTED_HOPS names more proxies, as for the app).
 * What the sender wrote stands to the left and is never read. */
export function callerOf(req: Request,
  env: Record<string, string | undefined>): string {
  const hops = Math.max(1, Number(env.MARKETING_TRUSTED_HOPS) || 1);
  const parts = (req.headers.get("x-forwarded-for") ?? "").split(",")
    .map((p) => p.trim()).filter(Boolean);
  return sourceOf(parts[Math.max(0, parts.length - hops)] ?? "local");
}

/** True when `who` already sent its share this minute. When the list is
 * full the one unheard of longest goes, never everybody. */
export function limited(who: string, now: number): boolean {
  const recent = (seen.get(who) ?? []).filter((t) => now - t < 60_000);
  seen.delete(who);
  seen.set(who, [...recent, now].slice(-PER_MINUTE));
  if (seen.size > MOST) seen.delete(seen.keys().next().value!);
  return recent.length >= PER_MINUTE;
}
