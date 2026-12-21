// The queue and the calendar in Gulf time (UTC+4, no daylight saving).
// Starting hours are a low-confidence default until the account has 20
// posts of its own (skills/zernio analytics). Pure.
import { auth, ZERNIO_API, type Req } from "./rules";

export type QueueSlot = { dayOfWeek: number; time: string };
const GULF_MS = 4 * 3_600_000;
const MIN = 60_000;

/** Weekdays 0 (Sunday) to 6: lunch and evening, five days a week. */
export const STARTING_SLOTS: readonly QueueSlot[] = [1, 2, 3, 4, 5]
  .flatMap((d) => [{ dayOfWeek: d, time: "12:30" },
    { dayOfWeek: d, time: "19:30" }]);

export function slotFault(slots: readonly QueueSlot[]): string | null {
  if (slots.length === 0) return "no slot";
  for (const s of slots) {
    if (!Number.isInteger(s.dayOfWeek) || s.dayOfWeek < 0
      || s.dayOfWeek > 6) return `day ${s.dayOfWeek} is not 0 to 6`;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.time)) {
      return `time ${s.time} is not 24-hour HH:MM`;
    }
  }
  return null;
}

export function setSlotsRequest(key: string, i: { profileId: string;
  name: string; slots: readonly QueueSlot[] }): Req {
  const bad = slotFault(i.slots);
  if (bad) throw new Error(`queue refused: ${bad}`);
  // Docs: https://docs.zernio.com/v2 (`POST /v2/profiles/{profileId}/
  // queues`, `createQueue`, read 2026-12-21): the profile is in the
  // path; the body needs `name`, `timezone` and `slots`.
  return { method: "POST", url: `${ZERNIO_API}/profiles/${
    encodeURIComponent(i.profileId)}/queues`,
  headers: { ...auth(key), "content-type": "application/json" },
  body: JSON.stringify({ name: i.name, timezone: "Asia/Dubai",
    slots: i.slots }) };
}

/** The instants of a weekly grid after `from`, in order. */
export function instantsAfter(slots: readonly QueueSlot[], from: Date,
  count: number): Date[] {
  const out: Date[] = [];
  const day0 = Math.floor((from.getTime() + GULF_MS) / 864e5);
  for (let d = 0; d < 400 && out.length < count + 60; d++) {
    const dayMs = (day0 + d) * 864e5 - GULF_MS;
    const dow = new Date(dayMs + GULF_MS).getUTCDay();
    for (const s of slots.filter((x) => x.dayOfWeek === dow)) {
      const [h, m] = s.time.split(":").map(Number);
      const at = dayMs + (h! * 60 + m!) * MIN;
      if (at > from.getTime()) out.push(new Date(at));
    }
  }
  return out.sort((a, b) => +a - +b);
}

/** The next free instants for `count` posts: none within `gapMin` of an
 * instant already taken, never in the past. */
export function freeInstants(slots: readonly QueueSlot[], from: Date,
  count: number, taken: readonly Date[], gapMin = 60): Date[] {
  const used = taken.map((t) => t.getTime());
  const out: Date[] = [];
  for (const at of instantsAfter(slots, from, count)) {
    if (out.length === count) break;
    if (used.some((u) => Math.abs(u - at.getTime()) < gapMin * MIN)) continue;
    used.push(at.getTime());
    out.push(at);
  }
  return out;
}
