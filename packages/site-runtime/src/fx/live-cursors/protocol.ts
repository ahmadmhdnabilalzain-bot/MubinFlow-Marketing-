// Live visitor cursors: the one message shape the page and the relay
// share. A message holds a throw-away random id, a position as a share
// of the mount (0 to 1) and nothing else: no name, no device, no time
// the visitor could be told apart by. The relay and the page both
// check every message with `readMessage`, so neither trusts the other.

export interface Move { id: string; x: number; y: number }
export interface Gone { id: string; gone: true }
export type Message = Move | Gone;

export const ID_RE = /^[a-z0-9]{8,16}$/;
export const ROOM_RE = /^[a-z0-9/_-]{1,64}$/;
/** The most bytes of one message the relay reads. */
export const MAX_BYTES = 128;

const round = (n: number) => Math.round(n * 1000) / 1000;
const share = (n: unknown): number | null =>
  typeof n === "number" && Number.isFinite(n)
    ? round(Math.min(1, Math.max(0, n))) : null;

/** A random id for this page load only; it is never stored. */
export function newId(fill: (b: Uint8Array<ArrayBuffer>) => unknown =
  (b) => crypto.getRandomValues(b)): string {
  const bytes = new Uint8Array(10);
  fill(bytes);
  return Array.from(bytes, (b) => (b % 36).toString(36)).join("");
}

/** The room of a page: its path, lower case, nothing else. A page
 * address never carries a query or a fragment into the room. */
export function roomOf(pathname: string): string {
  const room = pathname.toLowerCase().replace(/[^a-z0-9/_-]+/g, "-")
    .replace(/\/{2,}/g, "/").slice(0, 64);
  return ROOM_RE.test(room) ? room : "/";
}

/** The message a text holds, or null when it is anything else. Extra
 * fields are dropped, so a page cannot be made to carry a name. */
export function readMessage(text: string): Message | null {
  if (text.length > MAX_BYTES) return null;
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return null; }
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r["id"] !== "string" || !ID_RE.test(r["id"])) return null;
  if (r["gone"] === true) return { id: r["id"], gone: true };
  const x = share(r["x"]), y = share(r["y"]);
  return x === null || y === null ? null : { id: r["id"], x, y };
}

export const isGone = (m: Message): m is Gone => "gone" in m;
