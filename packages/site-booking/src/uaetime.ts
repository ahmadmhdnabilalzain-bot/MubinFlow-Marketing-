/** The UAE keeps one fixed offset all year (UTC+4, no daylight
 * saving). Every function here computes from that offset alone, so
 * the host's own time zone can never move a slot. */
export const OFFSET_MS = 4 * 3600_000;
export const DAY_MS = 86_400_000;
export const MIN_MS = 60_000;

const pad = (n: number) => String(n).padStart(2, "0");

/** Epoch ms of UAE local midnight of "YYYY-MM-DD", or null. */
export function dayStart(date: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  return t - OFFSET_MS;
}

export interface Parts {
  date: string; weekday: number; minutes: number;
  y: number; m: number; d: number;
}

export function parts(ms: number): Parts {
  const t = new Date(ms + OFFSET_MS);
  const y = t.getUTCFullYear();
  const m = t.getUTCMonth() + 1;
  const d = t.getUTCDate();
  return {
    date: `${y}-${pad(m)}-${pad(d)}`, weekday: t.getUTCDay(),
    minutes: t.getUTCHours() * 60 + t.getUTCMinutes(), y, m, d,
  };
}

export function clock(ms: number): string {
  const p = parts(ms);
  return `${pad(Math.floor(p.minutes / 60))}:${pad(p.minutes % 60)}`;
}

/** "2026-12-21T09:00:00+04:00" for any instant. */
export function toIso(ms: number): string {
  return `${parts(ms).date}T${clock(ms)}:00+04:00`;
}

const ISO = new RegExp(
  "^(\\d{4}-\\d{2}-\\d{2})T(\\d{2}):(\\d{2})(?::\\d{2})?"
  + "(Z|[+-]\\d{2}:\\d{2})?$");

/** Parse an ISO time. One with no offset is read as UAE time; one with
 * an offset or Z is converted. Anything else is null. */
export function parseIso(s: string): number | null {
  const m = ISO.exec(s);
  if (!m) return null;
  const base = dayStart(m[1] ?? "");
  if (base === null) return null;
  const local = base + (Number(m[2]) * 60 + Number(m[3])) * MIN_MS;
  const z = m[4];
  if (!z) return local;
  if (z === "Z") return local + OFFSET_MS;
  const sign = z.startsWith("-") ? -1 : 1;
  const off = (Number(z.slice(1, 3)) * 60 + Number(z.slice(4, 6))) * MIN_MS;
  return local + OFFSET_MS - sign * off;
}

export function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(":");
  return Number(h) * 60 + Number(m);
}
