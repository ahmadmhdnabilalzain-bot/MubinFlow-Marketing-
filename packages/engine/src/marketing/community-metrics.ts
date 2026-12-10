// Community metrics: how fast people were answered. Definitions follow
// skills/community-manager/frameworks/measuring-answers.md, read
// 2026-12-10: share inside window = items first answered inside their
// window over items due; median is the middle value (mean of the two
// middle ones for an even count); the 90th percentile is the value at
// position ceil(0.9 x n) of the sorted list (nearest rank); under 20
// items the percentile is labelled indicative. Floor 90% [judgment].
import {
  COMMUNITY_WINDOWS, communityStopsClock, communityWindowFor,
  type CommunityClass, type CommunityItem, type CommunityWindows,
} from "./community-record";

export const COMMUNITY_SHARE_FLOOR = 0.9;
export const COMMUNITY_INDICATIVE_BELOW = 20;

export interface CommunityMetrics {
  readonly due: number;
  readonly answered: number;
  readonly inside: number;
  readonly missed: number;
  readonly pending: number;
  /** inside / due, or null when nothing is due. */
  readonly shareInside: number | null;
  readonly medianMinutes: number | null;
  readonly p90Minutes: number | null;
  readonly indicative: boolean;
  readonly belowFloor: boolean;
  readonly missedIds: readonly string[];
}

const MIN = 60_000;

/** Minutes from receipt to the reply that stopped the clock. */
export function communityResponseMinutes(item: CommunityItem): number | null {
  if (!communityStopsClock(item) || item.firstReply === undefined)
    return null;
  return (Date.parse(item.firstReply.at) - Date.parse(item.receivedAt)) / MIN;
}

export function communityMedian(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** Nearest rank: the value at position ceil(p x n) of the sorted list. */
export function communityPercentile(values: readonly number[],
  p: number): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  return s[Math.max(1, Math.ceil(p * s.length)) - 1]!;
}

type Status = "inside" | "missed" | "pending" | "not-due";

function statusOf(item: CommunityItem, now: number,
  windows: CommunityWindows): Status {
  const win = communityWindowFor(item, windows);
  const mins = communityResponseMinutes(item);
  if (mins !== null) return mins <= win ? "inside" : "missed";
  const waited = (now - Date.parse(item.receivedAt)) / MIN;
  return waited > win ? "missed" : "pending";
}

/** Metrics for the items received up to `now`. An item with no reply
 * that has passed its window counts as missed; one still inside its
 * window is pending and not yet due. An item received after `now` is
 * left out. */
export function communityMetrics(items: readonly CommunityItem[],
  now: string, windows: CommunityWindows = COMMUNITY_WINDOWS):
  CommunityMetrics {
  const t = Date.parse(now);
  const seen = items.filter((i) => Date.parse(i.receivedAt) <= t);
  const rows = seen.map((i) => ({ i, s: statusOf(i, t, windows) }));
  const inside = rows.filter((r) => r.s === "inside").length;
  const missed = rows.filter((r) => r.s === "missed");
  const pending = rows.filter((r) => r.s === "pending").length;
  const due = inside + missed.length;
  const times = seen.map(communityResponseMinutes)
    .filter((m): m is number => m !== null);
  const share = due === 0 ? null : inside / due;
  return { due, answered: times.length, inside, missed: missed.length,
    pending, shareInside: share,
    medianMinutes: communityMedian(times),
    p90Minutes: communityPercentile(times, 0.9),
    indicative: times.length < COMMUNITY_INDICATIVE_BELOW,
    belowFloor: share !== null && share < COMMUNITY_SHARE_FLOOR,
    missedIds: missed.map((r) => r.i.id) };
}

/** Metrics by class: the class that misses is the one to fix first. */
export function communityMetricsByClass(items: readonly CommunityItem[],
  now: string, windows: CommunityWindows = COMMUNITY_WINDOWS):
  Partial<Record<CommunityClass, CommunityMetrics>> {
  const out: Partial<Record<CommunityClass, CommunityMetrics>> = {};
  for (const c of new Set(items.map((i) => i.cls)))
    out[c] = communityMetrics(items.filter((i) => i.cls === c), now,
      windows);
  return out;
}
